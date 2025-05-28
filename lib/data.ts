import connection from './db'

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
  const [rows] = await connection.query('SELECT * FROM listings ORDER BY id DESC')
  return rows as Listing[]
}

export async function addListing(listing: Omit<Listing, 'id'>): Promise<Listing> {
  console.log('Adding listing:', listing)
  const { title, description, size, price, startDate, endDate, photos } = listing
  const [result] = await connection.query(
    'INSERT INTO listings (title, description, size, price, start_date, end_date, photos) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, description, size, price, startDate, endDate, photos ? photos.join(', ') : ''] // TODO handle photos properly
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
    photos
  }
}