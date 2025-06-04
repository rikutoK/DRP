export type Listing = {
  id: number
  street: string
  city: string
  postcode: string
  country: string
  latitude: number
  longitude: number
  description: string
  size: number
  price: number
  start_date: Date
  end_date: Date
  photos: string[]
}
