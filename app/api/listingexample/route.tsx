import { addListing } from "@/lib/data"
import { createListingsTableIfNotExists } from "@/lib/tasks"
import { Listing } from "@/lib/types";

import { NextRequest, NextResponse } from "next/server"

const photo_url = "/api/uploads/1749041897993-imp-130820-campus1-lib-008_136473_001 (1).jpg"; // Use your actual photo URL

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomFloat(min: number, max: number, decimals = 6): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

function getRandomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

const createRandomListing = (): Omit<Listing, "id"> => {
  const start = new Date("2025-06-01");
  const end = new Date("2025-09-30");
  const startDate = getRandomDate(start, end);
  const endDate = getRandomDate(startDate, end);

  return {
    host_id: 1,
    street: `South Kensington`,
    city: "London",
    postcode: `SW7 ${getRandomInt(1, 9)}${String.fromCharCode(getRandomInt(65, 90))}`,
    country: "United Kingdom",
    latitude: getRandomFloat(50.5, 51.5),
    longitude: getRandomFloat(-0.5, 0.5),
    description: "Empty storage unit available for rent.",
    size: getRandomInt(1, 100),
    price: getRandomInt(1, 500),
    start_date: startDate,
    end_date: endDate,
    photos: [photo_url],
    prohibited_items: ["Liquid", "Food"],
    seller_bio: "I am a test seller bio"
  };
};

export async function POST(req: NextRequest) {
  await createListingsTableIfNotExists()

  const listings: Omit<Listing, "id">[] = Array.from({ length: 10 }, createRandomListing);

  for (const listing of listings) {
    await addListing(listing);
  }

  return NextResponse.json({ status: 200 })
}
