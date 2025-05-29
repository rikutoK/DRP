import { NextRequest, NextResponse } from 'next/server'
import connection from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const [rows] = await connection.query("DROP TABLE IF EXISTS listings;")

    return NextResponse.json({ result: rows })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}