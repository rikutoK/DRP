"use client"

/* client side map wrapper */
import type { SerializableListingWithReview } from "@/lib/types"

import Map from "../ui/Map"
import { MapProps } from "../ui/Map"
import { memo } from "react"

/* Memo wraps round a component and skips re-rendering if its props are shallow
   equal to the prev render's props */

export default memo(function MapClient(props: MapProps) {
  return (
    <main className="flex-1 relative h-screen overflow-hidden">
      <Map {...props} />
    </main>
  )
})
