import { getListingById } from "@/lib/data"
import { getReviewStatsForListing, getReviewsForListing } from "@/lib/reviews"

import Listing from "./Listing.client"

import { notFound } from "next/navigation"

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  /* Simple validity checks */
  if (Number.isNaN(numId)) return notFound()

  const listing = await getListingById(numId)
  if (!listing) return notFound()

  const reviews = await getReviewsForListing(numId, 1)
  const reviewStats = await getReviewStatsForListing(numId)

  return (
    <Listing
      listing={listing}
      reviews={reviews}
      reviewStats={reviewStats}
      coords={{ latitude: listing.latitude, longitude: listing.longitude }}
    />
  )
}
