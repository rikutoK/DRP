import BackButton from "@/app/ui/Back"
import Review from "@/app/ui/Reviews"
import { type Listing, getListingById } from "@/lib/data"
import { getReviewsForListing } from "@/lib/reviews"

import Link from "next/link"
import { notFound, useRouter } from "next/navigation"

export const dynamic = "force-dynamic"

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  /* Simple validity checks */
  if (Number.isNaN(numId)) return notFound()
  const listing = await getListingById(numId)
  if (!listing) return notFound()
  const reviews = await getReviewsForListing(numId, 1)

  /* Format dates */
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
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      {/* Back button */}
      <div style={{ marginBottom: "1rem" }}>
        <BackButton text="← Back to all listings" />
      </div>

      {/* Title */}
      <h1 style={{ marginBottom: "1rem" }}>{listing.title}</h1>

      {/* Top section: description + gallery */}
      <div style={{ display: "flex", gap: "2rem", marginBottom: "2rem" }}>
        {/* Left: Description & details */}
        <div style={{ flex: 1 }}>
          <p style={{ marginBottom: "1rem" }}>{listing.description}</p>
          <ul style={{ listStyle: "none", padding: 0, marginBottom: "1rem" }}>
            <li>
              <strong>Available:</strong> {start} – {end}
            </li>
            <li>
              <strong>Price:</strong> £{listing.price} / mo
            </li>
            <li>
              <strong>Size:</strong> {listing.size} sqft
            </li>
          </ul>
          <button style={{ padding: "0.75rem 1.5rem" }}>Book / Contact</button>
        </div>
        {/* TODO: Fix photos in database and palce photo gallery here */}[ Photo gallery placeholder ]
      </div>

      <hr style={{ margin: "2rem 0" }} />

      {/* Reviews placeholder */}
      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ marginBottom: "1rem" }}>Reviews for &quot;{listing.title}&quot;</h2>
        <div className="grid grid-cols-3 gap-10">
          {reviews.map(review => (
            <Review
              key={review.id}
              id={review.id}
              author={review.author}
              title={review.title}
              text={review.text || ""}
              rating={review.rating}
              date={review.date}
              photos={review.photos}
            />
          ))}
        </div>
        <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
          <Link href="#" style={{ textDecoration: "underline" }}>
            See more…
          </Link>
        </div>
      </section>

      <hr style={{ margin: "2rem 0" }} />

      {/* Location placeholder */}
      <section>
        <h2>Location</h2>
        <div
          style={{
            width: "100%",
            height: 300,
            background: "#eee",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#666",
          }}
        >
          [ Map placeholder ]
        </div>
      </section>
    </div>
  )
}
