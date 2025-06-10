import BookingForm from "@/app/book/[id]/BookingForm"
import BackButton from "@/app/ui/Back"
import Navbar from "@/app/ui/Navbar"
import ReviewGrid from "@/app/ui/reviews/ReviewGrid"
import ReviewStats from "@/app/ui/reviews/ReviewStats"
import { getListingById } from "@/lib/data"
import { getReviewStatsForListing, getReviewsForListing } from "@/lib/reviews"

import Modal from "./Modal"

import Link from "next/link"
import { notFound } from "next/navigation"

export const dynamic = "force-dynamic"

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  /* Simple validity checks */
  if (Number.isNaN(numId)) return notFound()
  const listing = await getListingById(numId)
  if (!listing) return notFound()
  const reviews = await getReviewsForListing(numId, 1)
  const reviewStats = await getReviewStatsForListing(numId)

  /* Format dates */
  const start = listing.start_date
  const end = listing.end_date

  return (
    <>
      <Navbar />
      <div className="mx-36 my-6">
        {/* Back button */}
        <BackButton text="← Back to all listings" />
        {/* Title */}
        <h1 className="my-6 text-5xl">{listing.street}</h1>

        {/* Top section: description + gallery */}
        <div className="flex gap-8 mb-8">
          {/* Left: Description & details */}
          <div className="flex-1">
            <p className="mb-4 text-lg">{listing.description}</p>
            <ul className="list-none p-0 mt-4 *:text-lg">
              <li>
                <strong>Available:</strong> {start} – {end}
              </li>
              <li></li>
              <li>
                <strong>Size:</strong> {listing.size} sqft
              </li>
            </ul>
            <div className="flex *:m-4 ">
              <Modal>
                <div>
                  <BookingForm listingId={listing.id} pricePerDay={listing.price} startDate={start} endDate={end} />
                </div>
              </Modal>
            </div>
          </div>
          {/* TODO: Fix photos in database and place photo gallery here */}
          <div className="flex items-center justify-center w-80 h-64 bg-gray-200 text-gray-500">
            [ Photo gallery placeholder ]
          </div>
        </div>
      </div>
      <div className="divider"></div>
      <section className="mx-36 my-6">
        <h2 className="text-4xl mb-6">Reviews</h2>
        {reviews && reviews.length > 0 && (
          <>
            <div className="my-6 flex gap-6 h-min items-center">
              <ReviewStats reviewStats={reviewStats} />
              <p className="text-sm">
                <span className="text-xl leading-10">Rating guide</span>
                <br />
                <span className="font-bold">5 ⭐ Excellent:</span> Perfectly smooth; secure, clean space; proactive and
                friendly provider <br />
                <span className="font-bold">4 ⭐ Good:</span> Smooth experience; space as described; helpful
                communication <br />
                <span className="font-bold">3 ⭐ Fair:</span> Met basic expectations but had minor problems or delays{" "}
                <br />
                <span className="font-bold">2 ⭐ Problematic:</span> Major issues like late access or inaccurate
                listing; unreliable provider <br />
                <span className="font-bold">1 ⭐ Unacceptable:</span> Items lost/damaged or unsafe conditions; poor
                communication <br />
              </p>
            </div>
            <ReviewGrid reviews={reviews} />
            <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
              <Link href="#" style={{ textDecoration: "underline" }}>
                See more…
              </Link>
            </div>
          </>
        )}
        {(!reviews || reviews.length === 0) && (
          <p className="text-lg text-base-content/80">No reviews yet. Be the first to leave a review!</p>
        )}
      </section>

      <div className="divider"></div>

      {/* Location placeholder */}
      <section className="mx-36 my-6">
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
    </>
  )
}
