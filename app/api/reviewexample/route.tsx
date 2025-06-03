import connection from "@/lib/db"
import { createReviewExamples } from "@/lib/reviews"

import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  await createReviewExamples()
  return NextResponse.json({ status: 200 })
}
