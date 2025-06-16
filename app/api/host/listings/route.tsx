import { addListing } from "@/lib/data"
import { getCoordinates } from "@/lib/geolocation"
import { createBookingsTableIfNotExists, createListingsTableIfNotExists } from "@/lib/tasks"
import { getServerSocket } from "../../../../serverSocket.ts"

import fs from "fs/promises"
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import path from "path"
import { socket } from "@/app/socket.ts"

export const config = { api: { bodyParser: false } }

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()

    // ----- Pull fields --------------------------------------------------
    const field = (k: string) => form.get(k)?.toString() || ""
    const hostName = field("hostName")
    const title = field("title")
    const street = field("street")
    const city = field("city")
    const postcode = field("postcode")
    const country = field("country")
    const description = field("description")
    const size = Number(field("size"))
    const price = Number(field("price"))
    const startDate = new Date(field("startDate"))
    const endDate = new Date(field("endDate"))
    const prohibited = JSON.parse(field("prohibitedItems") || "[]") as string[]
    const sellerBio = field("sellerBio")

    // ----- Validate -----------------------------------------------------
    if (!street || !city || !postcode || Number.isNaN(size) || Number.isNaN(price))
      return NextResponse.json({ error: "Missing fields" }, { status: 400 })

    const coord = await getCoordinates(postcode)
    if (!coord) return NextResponse.json({ error: "Bad postcode" }, { status: 400 })

    // ----- Handle images -----------------------------------------------
    const files = form.getAll("photos") as File[]
    if (files.length === 0) return NextResponse.json({ error: "Need at least one photo" }, { status: 400 })

    const saved: string[] = []
    for (const f of files) {
      const unique = `${Date.now()}-${f.name}`
      const filePath = path.join(process.env.UPLOAD_DIR || "./public/uploads", unique)
      await fs.writeFile(filePath, Buffer.from(await f.arrayBuffer()))
      saved.push(`/api/uploads/${unique}`)
    }

    const listing = {
      host_name: hostName,
      title,
      street,
      city,
      postcode,
      country,
      latitude: coord.latitude,
      longitude: coord.longitude,
      description,
      size,
      price,
      start_date: startDate,
      end_date: endDate,
      photos: saved,
      prohibited_items: prohibited,
      seller_bio: sellerBio,
    }

    // ----- Insert listing ----------------------------------------------
    await createListingsTableIfNotExists()
    const newL = await addListing(listing)

    console.log(newL)

    // ----- Broadcast new listing to all clients ------------------------
    // const io = getServerSocket()
    // socket.emit("new-listing-post", newL)

    /* let nextjs purge server cache for /host/listings */
    revalidatePath("/host/listings")

    return NextResponse.json(newL, { status: 201 })
  } catch (err: any) {
    console.error(err)
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
