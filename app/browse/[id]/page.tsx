import { getListingById } from "@/lib/data"
import { getReviewStatsForListing, getReviewsForListing } from "@/lib/reviews"

import ListingClient from "./Listing.client"

import { notFound } from "next/navigation"


export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  if (isNaN(numId)) return notFound()

  // Fetch all data in parallel
  const [listing, reviews, reviewStats] = await Promise.all([
    getListingById(numId),
    getReviewsForListing(numId, 1),
    getReviewStatsForListing(numId),
  ])
  if (!listing) return notFound()

  return (
    <ListingClient
      listing={listing}
      reviews={reviews}
      reviewStats={reviewStats}
      coords={{ latitude: listing.latitude, longitude: listing.longitude }}
    />
  )
}
