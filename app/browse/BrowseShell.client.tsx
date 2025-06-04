"use client"

/* the shell recieves the data from the server page and wires all the widgets
   like the map together on the client's end */
import type { SerializableListing } from "@/lib/types"

import Filter from "./Filter.client"
import PostcodeBox from "./PostCodeBox.client"

import dynamic from "next/dynamic"
import React, { useState } from "react"

/* Lazy-load heavy map (no SSR) on hydration */
const Map = dynamic(() => import("@/app/browse/Map.client"), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center">Loading map…</div>,
})

type Props = {
  /* data from server route */
  initialListings: SerializableListing[]
  initialCoords: { latitude: number; longitude: number }
  postcode: string
  radius: number
  /* server-rendered markup passed via child pattern */
  children: React.ReactNode
}

/* owns local UI state, not data fetching */
export default function BrowseShell({ initialListings, initialCoords, postcode, radius, children }: Props) {
  /* Local state for potential future use (unsure if needed) */
  const [listings] = useState(initialListings)

  /* centre becomes client-state so map can re-render - definitely a client
      job since the map runs on the client anyways */
  const [centre, setCentre] = useState({
    postcode,
    latitude: initialCoords.latitude,
    longitude: initialCoords.longitude,
  })

  return (
    <div className="flex min-h-screen">
      {/* LEFT COLUMN: filters + cards */}
      <aside className="w-[500px] p-4 overflow-y-auto space-y-4">
        {/* new postcode box */}
        <PostcodeBox initial={centre.postcode} onCentre={setCentre} />
        {/* filter widgets */}
        {/* <Filter initial={radius} /> */}

        {/* server‐rendered cards */}
        {children}
      </aside>

      {/* RIGHT COLUMN: client‐side map */}
      {/* map re-centres whenever `centre` updates */}
      <Map centre={centre} listings={listings} />
    </div>
  )
}
