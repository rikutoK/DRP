import { type Listing, getListingById } from "@/lib/data"

import Card from "../../ui/Card"
import { notFound } from "next/navigation"

export const dynamic = "force-dynamic"

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const listing = await getListingById(Number(id))
  if (!listing) return notFound()
  const start = listing.start_date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
  const end = listing.end_date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <Card title={listing.title}>
        <p>{listing.description}</p>
        <p>
          <strong>Available:</strong> {start} - {end}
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
