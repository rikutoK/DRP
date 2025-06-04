import { getListings } from "@/lib/data"
import type { Listing } from "@/lib/types"

import { NextResponse } from "next/server"

export async function GET() {
  const listings: Listing[] = await getListings()
  return NextResponse.json(listings)
}
