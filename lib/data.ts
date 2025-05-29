import connection from "./db"
import createTableIfNotExists from "./tasks"

export type Listing = {
  id: number
  title: string
  description: string
  size: number
  price: number
  startDate: string
  endDate: string
  photos: string[]
}

export async function getListings(): Promise<Listing[]> {
  await createTableIfNotExists()
  const [rows] = await connection.query(
    `SELECT
     id, title, description, size, price,
     DATE_FORMAT(start_date, '%Y-%m-%d')   AS startDate,
     DATE_FORMAT(end_date,   '%Y-%m-%d')   AS endDate
   FROM listings
   ORDER BY id DESC;`,
  )
  return (rows as any[]).map(row => ({
    ...row,
    photos: row.photos ? (JSON.parse(row.photos) as string[]) : [],
  }))
}

export async function getListingById(id: number): Promise<Listing | null> {
  const [rows] = await connection.query<any[]>(
    `SELECT
       id,
       title,
       description,
       size,
       price,
       DATE_FORMAT(start_date, '%Y-%m-%d') AS startDate,
       DATE_FORMAT(end_date,   '%Y-%m-%d') AS endDate,
       photos
     FROM listings
     WHERE id = ?`,
    [id],
  )
  if (rows.length === 0) return null
  // TODO: parse JSON photos if needed
  const row = rows[0]
  return {
    ...row,
  }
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
