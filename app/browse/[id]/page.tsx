import { type Listing, getListingById } from "@/lib/data"

import Card from "../../ui/Card"
import { notFound } from "next/navigation"

export const dynamic = "force-dynamic"

type Props = { params: { id: string } }

export default async function ListingPage({ params }: Props) {
  const listing = await getListingById(Number(params.id))
  if (!listing) return notFound()

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <Card title={listing.title}>
        <p>{listing.description}</p>
        <p>
          <strong>Available:</strong> {listing.startDate} to {listing.endDate}
        </p>
        <p>
          <strong>Price:</strong> £{listing.price}
        </p>
        <p>
          <strong>Size:</strong> {listing.size} sqft
        </p>
        {/* TODO: render photos, booking form, messaging UI */}
        <button style={{ marginTop: "1rem", padding: "0.5rem 1rem" }}>Book this space</button>
      </Card>
    </div>
  )
}
