"use client"

/* the shell recieves the data from the server page and wires all the widgets
   like the map together on the client's end */
import { SortOption, sortOptions } from "@/lib/sortOption"
import type { SerializableListing } from "@/lib/types"

import Filter from "./Filter.client"

import dynamic from "next/dynamic"
import { useRouter, useSearchParams } from "next/navigation"
import React, { createContext, use, useCallback, useEffect, useMemo, useState } from "react"

/* context so child client components can select a listing */
export const SelectionContext = createContext<{
  select: (l: SerializableListing) => void
}>({ select: () => {} })

/* Lazy-load heavy map (no SSR) on hydration */
const Map = dynamic(() => import("@/app/browse/Map.client"), {
  ssr: false,
  loading: () => <div className="flex-1 flex items-center justify-center">Loading map…</div>,
})

type Props = {
  /* data from server route */
  listings: SerializableListing[]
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
  /* server-rendered markup passed via child pattern */
  children: React.ReactNode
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
  children,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()

  /* which listing (if any) is currently selected */
  const [selected, setSelected] = useState<Selected>(null)

  /* stable callback to pass through context */
  const select = useCallback((l: SerializableListing) => {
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

  const [sortBy, setSortBy] = useState<SortOption>("price")
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("sort", sortBy)
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [sortBy, router, searchParams])

  return (
    <SelectionContext.Provider value={{ select }}>
      <div className="flex h-screen">
        {/* LEFT COLUMN: filters + cards */}
        <aside className="w-[500px] p-4 overflow-y-auto space-y-4">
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
          />

          {/* sort options */}
          <div className="dropdown w-full">
            <div tabIndex={0} role="button" className="btn w-full">
              Sort By: {sortOptions.find(o => o.key === sortBy)?.label}
            </div>
            <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-1 w-full p-2 shadow-sm">
              {sortOptions.map(option => (
                <li key={option.key}>
                  <a
                    onClick={e => {
                      setSortBy(option.key)
                      if (document.activeElement instanceof HTMLElement) {
                        document.activeElement.blur()
                      }
                    }}
                  >
                    {option.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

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

        {/* RIGHT --- map */}
        <Map centre={defaultCentre} listings={listings} selected={selected} />
      </div>
    </SelectionContext.Provider>
  )
}
