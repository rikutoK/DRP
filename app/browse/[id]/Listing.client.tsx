"use client"

import BookingForm from "@/app/book/[id]/BookingForm.client"
import BackButton from "@/app/ui/Back"
import Modal from "@/app/ui/Modal"
import Navbar from "@/app/ui/Navbar"
import PhotoCarousel from "@/app/ui/PhotoCarousel"
import ReviewGrid from "@/app/ui/reviews/ReviewGrid"
import ReviewStats from "@/app/ui/reviews/ReviewStats"
import { ReviewStatsType, ReviewType } from "@/lib/reviews"
import { SerializableListing, SerializableListingWithReview } from "@/lib/types"

import dynamic from "next/dynamic"
import Link from "next/link"

const Map = dynamic(() => import("@/app/browse/Map.client"), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center">Loading map…</div>,
})

type ListingProps = {
  listing: SerializableListing
  reviews: ReviewType[]
  reviewStats: ReviewStatsType
  coords?: { latitude: number; longitude: number }
}

export default function Listing({ listing, reviews, reviewStats, coords }: ListingProps) {
  const start = listing.start_date
  const end = listing.end_date
  const listingWithReview: SerializableListingWithReview = {
    ...listing,
    avg_rating: reviewStats.averageRating ? Number(reviewStats.averageRating) : null,
  }
  return (
    <>
      <Navbar />
      <section className="mx-36 my-6">
        {/* Back button */}
        <BackButton text="← Back to all listings" />
        {/* Top section: description + gallery */}
        <div className="flex items-start gap-8 mb-8">
          {/* Left: Description & details */}
          <div className="flex-1/2">
            {/* Title */}
            <h1 className="my-6 text-5xl">{listing.street}</h1>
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
              <p className="place-content-center text-3xl">£{listing.price}</p>
              <Modal>
                <BookingForm listingId={listing.id} pricePerDay={listing.price} startDate={start} endDate={end} />
              </Modal>
            </div>
          </div>
          <div className="w-[26rem] *:flex-1/2">
            <PhotoCarousel id={0} photos={listing.photos} />
          </div>
        </div>
      </section>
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
            {/* <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
              <Link href="#" style={{ textDecoration: "underline" }}>
                See more…
              </Link>
            </div> */}
          </>
        )}
        {(!reviews || reviews.length === 0) && (
          <p className="text-lg text-base-content/80">No reviews yet. Be the first to leave a review!</p>
        )}
      </section>

      <div className="divider"></div>

      {/* Location placeholder */}
      <section className="mx-36 *:my-6">
        <h2 className="text-4xl">Location</h2>
        <div className="size-full bg-gray-200 items-center justify-center overflow-hidden border rounded-lg">
          {coords && (
            <Map centre={{ postcode: listing.postcode, ...coords }} listings={[listingWithReview]} selected={null} />
          )}
          {!coords && <p className="text-lg"> Error when locating the listing</p>}
        </div>
      </section>
    </>
  )
}
