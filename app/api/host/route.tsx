import { NextRequest, NextResponse } from 'next/server'
import { getListings, addListing, type Listing } from '@/lib/data'

export async function POST(request: NextRequest) {
  console.log('Received request to add a new listing')
  const data = await request.json()
  const { title, description, size, price, startDate, endDate, photos } = data

  // rudimentary server-side validation
  if (
    !title ||
    !description ||
    typeof size !== 'number' ||
    typeof price !== 'number' ||
    !startDate ||
    !endDate
  ) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const newItem = await addListing({
    title: title as string,
    description: description as string,
    size: Number(size),
    price: Number(price),
    startDate: new Date(startDate),
    endDate: new Date(endDate),
    photos: photos as string[],
  })

  return NextResponse.json(newItem, { status: 201 })
}