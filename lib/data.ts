import connection from "./db"
import { formatDate } from "./formatters"
import { createReviewsTableIfNotExists } from "./reviews"
import { SortOption } from "./sortOption"
import { createListingsTableIfNotExists } from "./tasks"
/* --------------------- Booking Helpers ----------------------------- */

import { createBookingsTableIfNotExists } from "./tasks"
import type { BookedListing, Listing, SerializableListing, SerializableListingWithReview } from "./types"

/* --------------------- Listing Helpers ----------------------------- */

export interface ListingsFilter {
  center?: { lat: number; lng: number }
  radiusKm?: number
  priceMin?: number
  priceMax?: number
  sizeMin?: number
  sizeMax?: number
  startDate?: string
  endDate?: string
  sortBy?: SortOption
}

export async function getListings(): Promise<SerializableListing[]> {
  await createListingsTableIfNotExists()
  const [rows] = await connection.query("SELECT * FROM listings ORDER BY id DESC")
  return (rows as any[]).map(row => ({
    ...row,
    start_date: formatDate(row.start_date),
    end_date: formatDate(row.end_date),
    photos: JSON.parse(row.photos) as string[],
    prohibited_items: JSON.parse(row.prohibited_items) as string[],
  }))
}

export async function getListingsWithAvgReview(filters: ListingsFilter = {}): Promise<SerializableListingWithReview[]> {
  await Promise.all([
    createListingsTableIfNotExists(),
    createReviewsTableIfNotExists(),
    createBookingsTableIfNotExists(),
  ])

  const { center, radiusKm, priceMin, priceMax, sizeMin, sizeMax, startDate, endDate, sortBy } = filters

  let sql = `
    SELECT l.*, COALESCE(r.avg_rating, 0) AS avg_rating
    FROM listings l
    LEFT JOIN (
      SELECT listing_id, AVG(rating) AS avg_rating
      FROM reviews
      GROUP BY listing_id
    ) r ON r.listing_id = l.id
    LEFT JOIN bookings b
      ON b.listing_id = l.id
     AND b.status IN ('pending', 'accepted')`

  const conditions: string[] = [
    "b.id IS NULL", // only listings without bookings
  ]
  const params: any[] = []

  // Spatial filter
  if (center && radiusKm != null) {
    conditions.push(`ST_Distance_Sphere(POINT(l.longitude, l.latitude), POINT(?, ?)) <= ?`)
    params.push(center.lng, center.lat, radiusKm * 1000)
  }

  // Price range
  const hasPriceMin = Number.isFinite(priceMin)
  const hasPriceMax = Number.isFinite(priceMax)
  if (hasPriceMin && hasPriceMax) {
    conditions.push("l.price BETWEEN ? AND ?")
    params.push(priceMin, priceMax)
  } else if (hasPriceMin) {
    conditions.push("l.price >= ?")
    params.push(priceMin)
  } else if (hasPriceMax) {
    conditions.push("l.price <= ?")
    params.push(priceMax)
  }

  // Size range
  const hasSizeMin = Number.isFinite(sizeMin)
  const hasSizeMax = Number.isFinite(sizeMax)
  if (hasSizeMin && hasSizeMax) {
    conditions.push("l.size BETWEEN ? AND ?")
    params.push(sizeMin, sizeMax)
  } else if (hasSizeMin) {
    conditions.push("l.size >= ?")
    params.push(sizeMin)
  } else if (hasSizeMax) {
    conditions.push("l.size <= ?")
    params.push(sizeMax)
  }

  // Availability dates: ensure full filter range within listing dates

  if (startDate != null && endDate != null) {
    conditions.push("l.start_date <= ?")
    params.push(new Date(startDate))
    conditions.push("l.end_date >= ?")
    params.push(new Date(endDate))
  }

  if (conditions.length) sql += ` WHERE ${conditions.join(" AND ")}`

  sql += sortBy !== undefined ? ` ORDER BY ${sortBy} ${sortBy == "avg_rating" ? "DESC" : "ASC"}` : " ORDER BY l.id DESC"

  const [rows] = await connection.query<any[]>(sql, params)

  return rows.map(row => ({
    ...row,
    price: Number(row.price),
    size: Number(row.size),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    start_date: formatDate(row.start_date),
    end_date: row.end_date ? formatDate(row.end_date) : null,
    photos: row.photos ? (JSON.parse(row.photos) as string[]) : [],
    prohibited_items: row.prohibited_items ? (JSON.parse(row.prohibited_items) as string[]) : [],
    avg_rating: Number(row.avg_rating).toFixed(1),
  }))
}

export async function addListing(listing: Omit<Listing, "id">): Promise<Listing> {
  // console.log("Adding listing:", listing)
  const {
    host_name,
    title,
    street,
    city,
    postcode,
    country,
    latitude,
    longitude,
    description,
    size,
    price,
    start_date,
    end_date,
    photos,
    prohibited_items,
    seller_bio,
  } = listing
  await createListingsTableIfNotExists()
  const [result] = await connection.query(
    "INSERT INTO listings (host_name, title, street, city, postcode, country, latitude, longitude, description, size, price, start_date, end_date, photos, prohibited_items, seller_bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
      host_name.toLowerCase(),
      title,
      street,
      city,
      postcode,
      country,
      latitude,
      longitude,
      description,
      size,
      price,
      start_date,
      end_date,
      JSON.stringify(photos),
      JSON.stringify(prohibited_items || []),
      seller_bio || "",
    ],
  )
  const insertId = (result as any).insertId
  return {
    id: insertId,
    host_name,
    title,
    street,
    city,
    postcode,
    country,
    latitude,
    longitude,
    description,
    size,
    price,
    start_date,
    end_date,
    photos,
    prohibited_items,
    seller_bio,
  }
}

export async function getListingById(id: number): Promise<SerializableListing | null> {
  await createListingsTableIfNotExists()
  const [rows] = await connection.query<any[]>(
    `SELECT *
     FROM listings
     WHERE id = ?`,
    [id],
  )
  if (rows.length === 0) return null
  const row = rows[0]
  return {
    ...row,
    start_date: formatDate(row.start_date),
    end_date: formatDate(row.end_date),
    photos: JSON.parse(row.photos) as string[],
    prohibited_items: JSON.parse(row.prohibited_items) as string[],
  }
}

export async function addBooking(
  listingId: number,
  renterName: string,
  bookingStart: string,
  bookingEnd: string,
  items: string[],
  stored: string,
  notes: string,
) {
  createBookingsTableIfNotExists()
  await connection.query(
    `INSERT INTO bookings
       (listing_id, renter_name, status,
        start, end,
        items, stored_items, host_notes)
     VALUES (?,?, 'pending', ?, ?, ?, ?, ?)`,
    [listingId, renterName, new Date(bookingStart), new Date(bookingEnd), JSON.stringify(items), stored, notes],
  )

  console.log("Added booking with id: ", listingId)
}

export async function deleteBooking(id: number) {
  createBookingsTableIfNotExists()
  await connection.query("DELETE FROM bookings WHERE id = ?", [id])
}

export async function bookingsByListing(listingId: number, states: "pending" | "accepted" | "rejected"[]) {
  createBookingsTableIfNotExists()
  const [rows] = await connection.query<any[]>("SELECT * FROM bookings WHERE listing_id = ? AND status IN (?)", [
    listingId,
    states,
  ])
  return rows
}

export async function updateBooking(id: number) {
  createBookingsTableIfNotExists()
  await connection.query("UPDATE bookings SET status='accepted' WHERE id = ?", id)
}

/* Returns either the single booking or null */
export async function getBookingForListing(listingId: number) {
  await createBookingsTableIfNotExists()
  const [rows] = await connection.query<any[]>("SELECT * FROM bookings WHERE listing_id = ?", [listingId])
  if (rows.length === 0) return null
  const row = rows[0]
  return row
}

// select all listings for a host plus any matching booking
export async function getBookedListings(name: string): Promise<BookedListing[]> {
  await Promise.all([createBookingsTableIfNotExists(), createListingsTableIfNotExists])
  const [rows] = await connection.query<any[]>(
    `
    SELECT
      l.id, l.host_name, l.title, l.street, l.city, l.postcode, l.country,
      l.latitude, l.longitude, l.description,
      l.size, l.price,
      l.start_date AS l_start, l.end_date AS l_end,
      l.photos, l.prohibited_items, l.seller_bio,
      b.id   AS bookingId,
      b.renter_name,
      b.start,
      b.end,
      b.items,
      b.stored_items,
      b.host_notes,
      b.requested_at,
      b.status
    FROM listings l
    LEFT JOIN bookings b
      ON l.id = b.listing_id
    WHERE l.host_name = ?
  `,
    [name.toLowerCase()],
  )

  return rows.map(row => ({
    id: row.id,
    host_name: row.host_name,
    title: row.title,
    street: row.street,
    city: row.city,
    postcode: row.postcode,
    country: row.country,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    description: row.description,
    size: Number(row.size),
    price: Number(row.price),
    start_date: formatDate(row.l_start),
    end_date: formatDate(row.l_end),
    photos: JSON.parse(row.photos),
    prohibited_items: JSON.parse(row.prohibited_items || "[]"),
    seller_bio: row.seller_bio || "",
    bookingId: row.bookingId ?? null,
    renter_name: row.renter_name ?? null,
    start: row.start ? formatDate(row.start) : null,
    end: row.end ? formatDate(row.end) : null,
    items: row.items ?? null,
    stored_items: row.stored_items ?? null,
    host_notes: row.host_notes ?? null,
    requested_at: row.requested_at ? formatDate(row.requested_at) : null,
    status: row.status ?? null,
  }))
}

export async function getPendingByListing(listingId: number) {
  createBookingsTableIfNotExists()
  const [rows] = await connection.query<any[]>("SELECT * FROM bookings WHERE listing_id=? AND status='pending'", [
    listingId,
  ])
  return rows[0] ?? null // at most one pending row
}

export async function bookingsForHost(hostName: string) {
  await createBookingsTableIfNotExists()
  const [rows] = await connection.query<any[]>(
    `SELECT b.*
       FROM bookings b
       JOIN listings l ON b.listing_id = l.id
      WHERE l.host_name = ?
      ORDER BY requested_at DESC`,
    [hostName],
  )
  return rows
}
