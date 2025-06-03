import connection from "./db"
import { createListingsTableIfNotExists } from "./tasks"

export type Listing = {
  id: number
  title: string
  description: string
  size: number
  price: number
  start_date: Date
  end_date: Date
  photos: string[]
}

export async function getListings(): Promise<Listing[]> {
  await createListingsTableIfNotExists()
  const [rows] = await connection.query("SELECT * FROM listings ORDER BY id DESC")
  return (rows as any[]).map(row => ({
    ...row,
    photos: JSON.parse(row.photos) as string[],
  }))
}

export async function addListing(listing: Omit<Listing, "id">): Promise<Listing> {
  console.log("Adding listing:", listing)
  const { title, description, size, price, start_date, end_date, photos } = listing
  await createListingsTableIfNotExists()
  const [result] = await connection.query(
    "INSERT INTO listings (title, description, size, price, start_date, end_date, photos) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, description, size, price, start_date, end_date, JSON.stringify(photos)],
  )
  const insertId = (result as any).insertId
  return {
    id: insertId,
    title,
    description,
    size,
    price,
    start_date,
    end_date,
    photos,
  }
}

export async function getListingById(id: number): Promise<Listing | null> {
  await createListingsTableIfNotExists()
  const [rows] = await connection.query<any[]>(
    `SELECT id, title, description, size, price, start_date, end_date, photos
     FROM listings
     WHERE id = ?`,
    [id],
  )
  if (rows.length === 0) return null
  const row = rows[0]
  return {
    ...row,
    photos: JSON.parse(row.photos) as string[],
  }
}
