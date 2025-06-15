import { addListing } from "@/lib/data"
import { getRandomSubset } from "@/lib/random"
import { createReviewExamples } from "@/lib/reviews"
import { createListingsTableIfNotExists } from "@/lib/tasks"
import { Listing } from "@/lib/types"

import { NextRequest, NextResponse } from "next/server"

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getRandomFloat(min: number, max: number, decimals = 6): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals))
}

function getRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

function choose(choices: any[]) {
  var index = Math.floor(Math.random() * choices.length)
  return choices[index]
}

const PHOTOS = [
  "/api/uploads/1749591604558-wardrobe.jpeg",
  "/api/uploads/1749591331776-garage.jpeg",
  "/api/uploads/1749590968589-360_F_292492856_mFuliS4e0lfL1fcdmnOD8CwriNvauStW.jpg",
  "/api/uploads/1749577395983-w25as.jpg",
  "/api/uploads/1749591828426-underneath-bed.jpg",
  "/api/uploads/1749593197156-empty.jpg",
]

const createRandomListing = (): Omit<Listing, "id"> => {
  const start = new Date("2025-06-01")
  const end = new Date("2025-10-01")
  const startDate = getRandomDate(start, end)
  const endDate = getRandomDate(startDate, end)
  // avoid hyde park
  let latitude = getRandomFloat(51.484, 51.52)
  let longitude = getRandomFloat(-0.22, -0.13)
  while (51.50005 < latitude && latitude < 51.513 && -0.19 < longitude && longitude < -0.1509) {
    latitude = getRandomFloat(51.484, 51.52)
    longitude = getRandomFloat(-0.22, -0.13)
  }
  return {
    host_name: choose([
      "Alice",
      "Bob",
      "Carol",
      "Dave",
      "Eleanor",
      "Frank",
      "George",
      "Helen",
      "Rachel",
      "Julia",
      "Kevin",
      "Laura",
    ]),
    title: choose([
      "Secure Climate-Controlled Unit",
      "Affordable Self-Storage Locker",
      "24/7 Access Private Storage",
      "Compact Lockable Storage Box",
      "Spacious Garage-Size Unit",
      "Dry, Pest-Free Storage Space",
      "Drive-Up Container Storage",
      "Indoor Vault-Style Storage",
      "Basement Archive Storage",
      "Student-Friendly Storage Unit",
      "Premium Wine & Document Storage",
      "Boat & Caravan Storage Space",
      "Budget-Friendly Storage Locker",
      "Secure Document Vault",
      "Heavy-Duty Furniture Storage",
      "Pet-Safe Attic Storage",
      "Tool & Equipment Storage",
      "Archive-Safe Storage Unit",
      "CCTV-Monitored Storage",
      "Drive-In Ramp Storage",
      "Heated Art Storage Unit",
      "Easy-Load Storage Locker",
      "Weekend-Only Mini Storage",
      "Flexible Month-to-Month Unit",
      "High-Ceiling Warehouse Space",
    ]),
    street: "Exhibition Road",
    city: "London",
    postcode: `${choose(["W1", "SW7", "SW10", "W2"])} ${getRandomInt(1, 9)}${String.fromCharCode(getRandomInt(65, 90))}${String.fromCharCode(getRandomInt(65, 90))}`,
    country: "United Kingdom",
    latitude: latitude,
    longitude: longitude,
    description: choose([
      "Clean, dry, and secure storage space available in a private home. Can easily fit 2-3 boxes here.",
      "Spare space for a couple of boxes. I will be in almost every day so your items will not be left unattended.",
      "Safe lockable storage, please dont hesitate to ask any questions",
      "Ideal for short- or long-term storage needs. Non-shared space.",
      "Good storage space, flexible access, please contact me for more info!",
    ]),
    size: getRandomFloat(1, 15),
    price: getRandomFloat(1, 8, 2),
    start_date: startDate,
    end_date: endDate,
    photos: getRandomSubset(PHOTOS, undefined, 1),
    prohibited_items: ["Liquid", "Food"],
    seller_bio: "I am a test seller bio",
  }
}

export async function POST(req: NextRequest) {
  await createListingsTableIfNotExists()

  const listings: Omit<Listing, "id">[] = Array.from({ length: 50 }, createRandomListing)

  for (const listing of listings) {
    const listingMade = await addListing(listing)
    await createReviewExamples(listingMade.id)
  }

  return NextResponse.json({ status: 200 })
}
