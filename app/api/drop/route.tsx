import connection from "@/lib/db"

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    /* temp disable foreign-key checks */
    await connection.query("SET FOREIGN_KEY_CHECKS = 0;")

    /* drop tables in order */
    await connection.query("DROP TABLE IF EXISTS bookings;")
    await connection.query("DROP TABLE IF EXISTS reviews;")
    await connection.query("DROP TABLE IF EXISTS listings;")

    /* re-enable foreign-key checks*/
    await connection.query("SET FOREIGN_KEY_CHECKS = 1;")

    return NextResponse.json({ result: "All tables dropped successfully" })
  } catch (err: any) {
    console.error("Error dropping tables:", err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
