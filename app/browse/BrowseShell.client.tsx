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

  const centre = {
    postcode,
    latitude: initialCoords.latitude,
    longitude: initialCoords.longitude,
  }

  return (
    <div className="flex min-h-screen">
      {/* LEFT COLUMN: filters + cards */}
      <aside className="w-[500px] p-4 overflow-y-auto space-y-4">
        {/* new postcode box */}
        <PostcodeBox />
        {/* filter widgets */}
        {/* <Filter initial={radius} /> */}

        {/* server‐rendered cards */}
        {children}
      </aside>

      {/* RIGHT COLUMN: client‐side map */}
      {/* map re-centres whenever centre updates. 
        NOTE: 
        -By the state, each time centre changes, BrowserShell re-renders.
        This rerender invokes the <Map> component but React keeps the component
        instance the same since we do not give it a different key.
        -Re-render != unmount, (i.e. componnet is not removed from the tree,
         React just calls its function again with the updated params (centre)).
      */}
      <Map centre={centre} listings={listings} />
    </div>
  )
}
