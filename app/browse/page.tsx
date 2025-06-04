"use client"

import type { Listing } from "../../lib/types"
import Card from "../ui/Card"
import Map from "../ui/Map"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"

// app/browse/page.tsx

export default function BrowsePage() {
  const [data, setData] = useState<Listing[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchListings() {
      try {
        const res = await fetch("/api/browse", { method: "GET" })
        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.statusText}`)
        }
        const json: Listing[] = await res.json()
        setData(
          json.map(l => ({
            ...l,
            start_date: new Date(l.start_date),
            end_date: new Date(l.end_date),
          })),
        )
      } catch (err: any) {
        setError(err.message || "Unknown error")
      } finally {
        setLoading(false)
      }
    }

    fetchListings()
  }, [])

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
        {loading && <p style={{ textAlign: "center", marginTop: "2rem" }}>Loading listings…</p>}

        {!loading && error && <p style={{ color: "red", textAlign: "center", marginTop: "2rem" }}>{error}</p>}

        {!loading && !error && (!data || data.length === 0) && (
          <p style={{ textAlign: "center", marginTop: "2rem" }}>No listings found.</p>
        )}

        {!loading &&
          !error &&
          data &&
          data.map(listing => {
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
            const thumbnailUrl = listing.photos.length > 0 ? listing.photos[0] : "/uploads/placeholder.jpg"

            return (
              <Link
                key={listing.id}
                href={`/browse/${listing.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <Card title={listing.street}>
                  <div style={{ marginBottom: "0.5rem" }}>
                    <Image
                      src={thumbnailUrl}
                      alt={listing.street}
                      width={600}
                      height={400}
                      style={{ width: "100%", height: "auto" }}
                    />
                  </div>
                  <p>{listing.description}</p>
                  <p>
                    <strong>Available:</strong> {start} – {end}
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
      <main style={{ flex: 1, padding: "1rem", position: "relative" }}>
        <Map center={{ latitude: 51.505, longitude: -0.09 }} listings={data || []} />
      </main>
    </div>
  )
}
