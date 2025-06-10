import fs from "fs"
import mime from "mime-types"
import { NextResponse } from "next/server"
import path from "path"

/* handle GET to /api/uploads/<filename> */
export async function GET(request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params
  /* build absolute path /app/uploads/someImage.png */
  const filePath = path.join(process.env.UPLOAD_DIR || "/uploads", filename)
  console.log(filePath)
  /* return 404 if not exists */
  if (!fs.existsSync(filePath)) {
    return new NextResponse("Not Found", { status: 404 })
  }

  /* read file into buffer */
  const fileBuffer = await fs.promises.readFile(filePath)

  /* get MIME type based on the extension as the header requires this for 
     the browser to properly render the picture */
  const contentType = mime.lookup(filePath) || "application/octet-stream"

  const response = new NextResponse(fileBuffer)
  response.headers.set("Content-Type", contentType)
  return response
}
