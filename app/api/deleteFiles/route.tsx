import { PHOTOS } from "../listingexample/route"
import fs from "fs"
import mime from "mime-types"
import { NextResponse } from "next/server"
import path from "path"

/* handle GET to /api/uploads/<filename> */
export async function GET(request: Request) {
  const filePath = process.env.UPLOAD_DIR || "/uploads"
  fs.readdir(filePath, (err, files) => {
    if (err) {
      console.log(err)
      return NextResponse.json({ status: 500, error: err })
    }

    files.forEach(file => {
      const fileDir = path.join(filePath, file)
      console.log(`/api/uploads/${file}`)
      if (!PHOTOS.includes(`/api/uploads/${file}`)) {
        fs.unlinkSync(fileDir)
      }
    })
  })
  return NextResponse.json({ status: 200 })
}
