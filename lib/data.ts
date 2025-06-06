import connection from "./db"
import { formatDate } from "./formatters"
import { createListingsTableIfNotExists } from "./tasks"
import type { Listing, SerializableListing } from "./types"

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

export async function addListing(listing: Omit<Listing, "id">): Promise<Listing> {
  console.log("Adding listing:", listing)
  const {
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
    "INSERT INTO listings (street, city, postcode, country, latitude, longitude, description, size, price, start_date, end_date, photos, prohibited_items, seller_bio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [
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
