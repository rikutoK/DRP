import connection from "@/lib/db"

import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const [rows2] = await connection.query("DROP TABLE IF EXISTS reviews;")
    const [rows] = await connection.query("DROP TABLE IF EXISTS listings;")

    return NextResponse.json({ result: [rows, rows2] })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
