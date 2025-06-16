"use client"

/* the shell recieves the data from the server page and wires all the widgets
   like the map together on the client's end */
import { SortOption, sortOptions } from "@/lib/sortOption"
import type { SerializableListingWithReview } from "@/lib/types"

import CircularProgress from "@mui/material/CircularProgress"
import dynamic from "next/dynamic"
import { useRouter, useSearchParams } from "next/navigation"
import React, { createContext, use, useCallback, useEffect, useMemo, useState } from "react"
import ListingsTable from "./ListingsTable.server"

/* context so child client components can select a listing */
export const SelectionContext = createContext<{
  select: (l: SerializableListingWithReview) => void
}>({ select: () => {} })

/* Lazy-load heavy map (no SSR) on hydration */
const Map = dynamic(() => import("@/app/browse/Map.client"), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center">Loading map…</div>,
})

const Filter = dynamic(() => import("./Filter.client"), {
  ssr: false,
  loading: () => (
    <div className="flex justify-center py-4">
      <CircularProgress size={24} />
    </div>
  ),
})

type Props = {
  /* data from server route */
  listings: SerializableListingWithReview[]
  initialCoords: { latitude: number; longitude: number }
  postcode: string
  radius: number | null
  from: string | null
  to: string | null
  minPrice: number
  maxPrice: number
  initialMinPrice: number | null
  initialMaxPrice: number | null
  minSize: number
  maxSize: number
  initialMinSize: number | null
  initialMaxSize: number | null
  sort: SortOption | null
}

type Selected = { id: number; token: number } | null

/* owns local UI state, not data fetching */
export default function BrowseShell({
  listings,
  initialCoords,
  postcode,
  radius,
  from,
  to,
  minPrice,
  maxPrice,
  initialMinPrice,
  initialMaxPrice,
  minSize,
  maxSize,
  initialMinSize,
  initialMaxSize,
  sort,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [loadedListings, setLoadedListings] = useState<SerializableListingWithReview[]>(listings)

  /* which listing (if any) is currently selected */
  const [selected, setSelected] = useState<Selected>(null)

  /* stable callback to pass through context */
  const select = useCallback((l: SerializableListingWithReview) => {
    setSelected({ id: l.id, token: Date.now() })
  }, [])

  /* centre based on postcode */
  const defaultCentre = useMemo(
    () => ({
      postcode,
      latitude: initialCoords.latitude,
      longitude: initialCoords.longitude,
    }),
    [postcode, initialCoords.latitude, initialCoords.longitude],
  )

  const distanceFilter = radius === null ? undefined : radius

  return (
    <SelectionContext.Provider value={{ select }}>
      <div className="flex h-screen">
        {/* LEFT COLUMN: filters + cards */}
        <aside className="w-[500px] px-4 pb-4 overflow-y-auto space-y-4">
          {/* filter widgets */}
          <Filter
            postcode={postcode}
            initialRadius={radius}
            initialFrom={from}
            initialTo={to}
            minPrice={minPrice}
            maxPrice={maxPrice}
            initialMinPrice={initialMinPrice}
            initialMaxPrice={initialMaxPrice}
            minSize={minSize}
            maxSize={maxSize}
            initialMinSize={initialMinSize}
            initialMaxSize={initialMaxSize}
            sort={sort}
          />

          <ListingsTable loadedListings={loadedListings} setLoadedListings={setLoadedListings} />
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

        {/* RIGHT --- map */}
        <Map center={defaultCentre} listings={loadedListings} selected={selected} distanceFilter={distanceFilter} />
      </div>
    </SelectionContext.Provider>
  )
}
