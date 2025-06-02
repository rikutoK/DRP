import { addListing } from "@/lib/data"

import fs from "fs"
import { NextRequest, NextResponse } from "next/server"
import path from "path"

/* Tell Nextjs to auto parse body so we don't automatically get a
   req.json or req.body. We want to access raw request stream
   and parse it ourselves. */
export const config = {
  api: {
    bodyParser: false,
  },
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    /* Extract each text field (string | null) */
    const title = formData.get("title")?.toString() || ""
    const description = formData.get("description")?.toString() || ""
    const sizeStr = formData.get("size")?.toString() || ""
    const priceStr = formData.get("price")?.toString() || ""
    const startDate = formData.get("startDate")?.toString() || ""
    const endDate = formData.get("endDate")?.toString() || ""

    /* Basic server-side validation of required text fields */
    const size = Number(sizeStr)
    const price = Number(priceStr)
    if (!title || !description || isNaN(size) || isNaN(price) || !startDate || !endDate) {
      return NextResponse.json(
        /* TODO: Better errors? */
        { error: "Missing or invalid title/description/size/price/date" },
        { status: 400 },
      )
    }

    /* Get all entries named "photos" (html input name of form section).
       formData.getAll("photos") returns an array of File objects */
    const photoFiles = formData.getAll("photos") as File[]
    if (photoFiles.length < 1) {
      return NextResponse.json({ error: "At least one image is required" }, { status: 400 })
    }

    const UPLOAD_DIR = path.join(process.cwd(), "/public/drp38-uploads")


    if (!fs.existsSync(UPLOAD_DIR)) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true })
    }

    const savedPaths: string[] = []
    for (const file of photoFiles) {
      const originalName = file.name

      /* UUID is timestamp + originalName */
      const uniqueName = `${Date.now()}-${originalName}`
      const filePath = path.join(UPLOAD_DIR, uniqueName)

      /* Convert stream of bytes to buffer for fs.writeFile */
      const buffer = Buffer.from(await file.arrayBuffer())
      await fs.promises.writeFile(filePath, buffer)
      savedPaths.push(`/drp38-uploads/${uniqueName}`)
    }

    const newItem = await addListing({
      title,
      description,
      size,
      price,
      start_date: new Date(startDate),
      end_date: new Date(endDate),
      photos: savedPaths,
    })

    /* Return the new listing as JSON */
    return NextResponse.json(newItem, { status: 201 })
  } catch (err: any) {
    console.error("Error in /api/host:", err)
    return NextResponse.json({ error: "Internal server error: " + err.message }, { status: 500 })
  }
}
