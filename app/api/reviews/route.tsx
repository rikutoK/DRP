import { ReviewType, getReviewsForListing, insertReviewForListing } from "@/lib/reviews"

import { NextRequest, NextResponse } from "next/server"

/**
 * Upon request: gets a page of reviews for a listing
 * Usage example: GET /api/reviews?listing=5&page=1
 */
export const GET = async (req: NextRequest) => {
  const listingString = req.nextUrl.searchParams.get("listing")
  if (!listingString) {
    return NextResponse.json({ message: "Listing ID required" }, { status: 400 })
  }
  const listing = Number(listingString)
  const page = Number(req.nextUrl.searchParams.get("page")) || 1

  if (page < 1 || listing < 1) {
    return NextResponse.json({ message: "Invalid page or listing ID" }, { status: 400 })
  }

  const reviews: ReviewType[] = await getReviewsForListing(listing, page)
  return NextResponse.json(reviews)
}

/**
 * Upon request: adds a new review for a listing
 * Usage example: POST /api/reviews with body:
 * ```json
 * {
 *   "listing_id": 3,
 *   "author": "John Doe",
 *   "title": "Good storage!",
 *   "text": "It was easy to use",
 *   "rating": 5,
 *   "date": "2024-10-01T12:00:00Z",
 *   "photos": []
 * }
 */
export const POST = async (req: NextRequest) => {
  const review: Omit<ReviewType, "id"> = await req.json()
  if (!review) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
  }
  const newReview = await insertReviewForListing(review)
  return NextResponse.json(newReview, { status: 201 })
}
