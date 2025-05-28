import connection from './db'

export type Listing = {
  id: number
  title: string
  description: string
}

export async function getListings(): Promise<Listing[]> {
  const [rows] = await connection.query('SELECT id, title, description FROM listings ORDER BY id DESC')
  return rows as Listing[]
}
