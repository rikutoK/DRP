import { ReviewType, getReviewsForListing, insertReviewForListing } from "@/lib/reviews"

import { NextRequest, NextResponse } from "next/server"

/**
 * Upon request: gets a page of reviews for a listing
 * Usage example: GET /api/reviews/listing/1?page=1
 */
export const GET = async (
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ listingStr: string }>
  },
) => {
  const { listingStr } = await params
  const listing = Number(listingStr)
  const page = Number(req.nextUrl.searchParams.get("page")) || 1

  if (page < 1 || listing < 1) {
    return NextResponse.json({ message: "Invalid page or listing ID" }, { status: 400 })
  }

  const reviews: ReviewType[] = await getReviewsForListing(listing, page)
  return NextResponse.json(reviews)
}

/**
 * Upon request: adds a new review for a listing
 * Usage example: PUT /api/reviews/listing/2 with body:
 * ```json
 * {
 *   "author": "John Doe",
 *   "title": "Good storage!",
 *   "text": "It was easy to use",
 *   "rating": 5,
 *   "date": "2024-10-01T12:00:00Z",
 *   "photos": []
 * }
 */
export const PUT = async (
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ listingStr: string }>
  },
) => {
  const data = await req.json()
  const { listingStr } = await params
  const listing = Number(listingStr)
  if (!data || listing < 1) {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
  }
  try {
    const review: Omit<ReviewType, "id"> = { listing_id: listing, ...data }
    const newReview = await insertReviewForListing(review)
    return NextResponse.json(newReview, { status: 201 })
  } catch (error) {
    console.error("Error inserting review:", error)
    return NextResponse.json({ message: "Invalid review format" }, { status: 400 })
  }
}
