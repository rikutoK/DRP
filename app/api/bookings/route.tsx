import { addBooking } from "@/lib/data"
import { getCoordinates } from "@/lib/geolocation"
import { createBookingsTableIfNotExists } from "@/lib/tasks"

import fs from "fs/promises"
import { NextRequest, NextResponse } from "next/server"
import path from "path"

export const config = {
  api: { bodyParser: false },
}

export async function POST(request: NextRequest) {
  try {
    await createBookingsTableIfNotExists()

    const form = await request.formData()

    const listingId = Number(form.get("listingId")?.toString())
    const renterName = form.get("renterName")?.toString() || "Guest"
    const renterEmail = form.get("renterEmail")?.toString() || ""
    const bookingStart = form.get("bookingStart")?.toString() || ""
    const bookingEnd = form.get("bookingEnd")?.toString() || ""
    const storedItems = form.get("storedItems")?.toString() || ""
    const hostNotes = form.get("hostNotes")?.toString() || ""
    const itemsRaw = form.get("items")?.toString() || "[]"
    const items = JSON.parse(itemsRaw) as string[]

    /* simple validation */
    if (Number.isNaN(listingId) || !bookingStart || !bookingEnd || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    await addBooking(listingId, renterName, bookingStart, bookingEnd, items, storedItems, hostNotes)

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error("Booking error:", err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
