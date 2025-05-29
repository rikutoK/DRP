import connection from "./db"
import createTableIfNotExists from "./tasks"

export type Listing = {
  id: number
  title: string
  description: string
  size: number
  price: number
  startDate: Date
  endDate: Date
  photos: string[]
}

export async function getListings(): Promise<Listing[]> {
  await createTableIfNotExists()
  const [rows] = await connection.query("SELECT * FROM listings ORDER BY id DESC")
  return (rows as any[]).map(row => ({
    ...row,
    photos: row.photos ? (JSON.parse(row.photos) as string[]) : [],
  }))
}

export async function addListing(listing: Omit<Listing, "id">): Promise<Listing> {
  console.log("Adding listing:", listing)
  const { title, description, size, price, startDate, endDate, photos } = listing
  await createTableIfNotExists()
  const [result] = await connection.query(
    "INSERT INTO listings (title, description, size, price, start_date, end_date, photos) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [title, description, size, price, startDate, endDate, JSON.stringify(photos)],
  )
  const insertId = (result as any).insertId
  return {
    id: insertId,
    title,
    description,
    size,
    price,
    startDate,
    endDate,
    photos,
  }
}
