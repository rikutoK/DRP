import { type Listing, getListings } from "@/lib/data"

import Card from "../ui/Card"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function Page() {
  const data: Listing[] = await getListings()

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Left Navigation Bar */}
      <nav
        style={{
          width: "500px",
          background: "#eee",
          padding: "1rem",
          overflowY: "auto",
          height: "100vh",
        }}
      >
        {data.map(listing => {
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

          /* If photos available use first one as thumbnail, else use
             default placeholder */
          const thumbnailUrl = listing.photos.length > 0 ? listing.photos[0] : "/public/drp38-uploads/placeholder.jpg"
          console.log(thumbnailUrl)
          console.log(`/browse`)
          return (
            <Link key={listing.id} href={`/browse/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Card title={listing.title}>
                {/* Thumbnail image */}
                <div style={{ marginBottom: "0.5rem" }}>
                  <img
                    src={thumbnailUrl}
                    alt={listing.title}
                    style={{ width: "100%", height: "auto", borderRadius: 4 }}
                  />
                </div>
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
              </Card>
            </Link>
          )
        })}
      </nav>

      {/* Map */}
      <main style={{ flex: 1, padding: "1rem" }}>
        <h1>Map of locations</h1>
        <p>goes here</p>
      </main>
    </div>
  )
}
