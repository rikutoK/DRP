import { NextRequest, NextResponse } from "next/server"
import { likeReview } from "@/lib/reviews"

/** Upon request: likes a review
 *  Usage example: PUT /api/reviews/like/2
 */
export const PUT = async (
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ reviewId: string }>
  },
) => {
  const { reviewId } = await params
  const review = Number(reviewId)
  console.log(reviewId, review)
  if (review < 1) {
    return NextResponse.json({ message: "Invalid review ID" }, { status: 400 })
  }
  const likedReview = await likeReview(review)
  if (likedReview)
    return NextResponse.json(likedReview, { status: 200 })
  return NextResponse.json({ message: "Failed to like review" }, { status: 500 })
}
