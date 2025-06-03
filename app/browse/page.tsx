import { Coordinate } from "@/lib/coordinate"
import { type Listing, getListings } from "@/lib/data"

import Card from "../ui/Card"
import Map from "../ui/Map"
import Image from "next/image"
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
          const thumbnailUrl = listing.photos.length > 0 ? listing.photos[0] : "/uploads/placeholder.jpg"
          return (
            <Link key={listing.id} href={`/browse/${listing.id}`} style={{ textDecoration: "none", color: "inherit" }}>
              <Card title={listing.street}>
                {/* Thumbnail image (wrong, see mockup) */}
                {/* <div style={{ marginBottom: "0.5rem" }}>
                  <Image
                    src={thumbnailUrl}
                    alt={listing.street || "Unknown location"}
                    width={600} // ← REPLACE with your thumbnail’s actual width
                    height={400} // ← REPLACE with your thumbnail’s actual height
                    style={{ width: "100%", height: "auto" }}
                  />
                </div> */}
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
        <Map center={{ latitude: 51.505, longitude: -0.09 }} listings={data} />
      </main>
    </div>
  )
}
