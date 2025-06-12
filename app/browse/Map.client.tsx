"use client"

/* client side map wrapper */
import type { SerializableListingWithReview } from "@/lib/types"

import Map from "../ui/Map"
import { memo } from "react"

type MapProps = {
  centre: { postcode: string; latitude: number; longitude: number }
  listings: SerializableListingWithReview[]
  selected: { id: number; token: number } | null
}

/* Memo wraps round a component and skips re-rendering if its props are shallow
   equal to the prev render's props */

export default memo(function MapClient({ centre, listings, selected }: MapProps) {
  return (
    <main className="flex-1 relative h-screen overflow-hidden">
      <Map center={centre} listings={listings} selected={selected} />
    </main>
  )
})
