"use client"

/* client side map wrapper */
import type { SerializableListing } from "@/lib/types"

import Map from "../ui/Map"
import { memo } from "react"

export default memo(function MapClient({
  centre,
  listings,
}: {
  centre: { postcode: string; latitude: number; longitude: number }
  listings: SerializableListing[]
}) {
  return (
    <main className="flex-1 relative">
      <Map center={centre} listings={listings} />
    </main>
  )
})
