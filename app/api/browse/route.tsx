import { NextResponse } from 'next/server'
import { getListings, type Listing } from '@/lib/data'

export async function GET() {
  const listings: Listing[] = await getListings()
  return NextResponse.json(listings)
}