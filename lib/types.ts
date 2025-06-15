export type Listing = {
  id: number
  host_name: string
  title: string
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
  prohibited_items: string[]
  seller_bio: string
}

export type SerializableListing = {
  id: number
  host_name: string
  title: string
  street: string
  city: string
  postcode: string
  country: string
  latitude: number
  longitude: number
  description: string
  size: number
  price: number
  start_date: string
  end_date: string
  photos: string[]
  prohibited_items: string[]
  seller_bio: string
}

export type SerializableListingWithReview = SerializableListing & {
  avg_rating: number
}

export type BookedListing = {
  id: number
  host_name: string
  title: string
  street: string
  city: string
  postcode: string
  country: string
  latitude: number
  longitude: number
  description: string
  size: number
  price: number
  start_date: string
  end_date: string
  photos: string[]
  prohibited_items: string[]
  seller_bio: string
  bookingId: number | null
  renter_name: string | null
  start: string | null
  end: string | null
  items: string | null
  stored_items: string | null
  host_notes: string | null
  requested_at: string | null
  status: string | null
}
