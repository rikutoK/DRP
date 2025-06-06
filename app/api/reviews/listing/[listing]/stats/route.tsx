import { getReviewStatsForListing } from "@/lib/reviews"

import { NextRequest, NextResponse } from "next/server"

/**
 * Upon request: gets the stats for reviews of a listing
 * Usage example: GET /api/reviews/listing/1/stats
 */
export const GET = async (
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ listing: string }>
  },
) => {
  const { listing } = await params
  const listingNum = Number(listing)

  if (listingNum < 1) {
    return NextResponse.json({ message: "Invalid listing ID" }, { status: 400 })
  }

  const stats = await getReviewStatsForListing(listingNum)
  return NextResponse.json(stats)
}
