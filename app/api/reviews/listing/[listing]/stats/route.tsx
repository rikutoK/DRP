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
    params: Promise<{ listingStr: string }>
  },
) => {
  const { listingStr } = await params
  const listing = Number(listingStr)

  if (listing < 1) {
    return NextResponse.json({ message: "Invalid listing ID" }, { status: 400 })
  }

  const stats = await getReviewStatsForListing(listing)
  return NextResponse.json(stats)
}
