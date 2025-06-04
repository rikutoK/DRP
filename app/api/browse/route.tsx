import { getListings } from "@/lib/data"
import type { SerializableListing } from "@/lib/types"

import { NextResponse } from "next/server"

export async function GET() {
  const listings: SerializableListing[] = await getListings()
  return NextResponse.json(listings)
}
