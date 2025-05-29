import { type Listing, getListings } from "@/lib/data"

import { NextResponse } from "next/server"

export async function GET() {
  const listings: Listing[] = await getListings()
  return NextResponse.json(listings)
}
