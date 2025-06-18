"use client"

/* the shell recieves the data from the server page and wires all the widgets
   like the map together on the client's end */
import { formatDate } from "@/lib/formatters"
import { SortOption, sortOptions } from "@/lib/sortOption"
import type { Listing, SerializableListingWithReview } from "@/lib/types"

import ListingsTable from "./ListingsTable.server"

import { socket } from "../socket"
import CircularProgress from "@mui/material/CircularProgress"
import dynamic from "next/dynamic"
import { useRouter, useSearchParams } from "next/navigation"
import React, { createContext, use, useCallback, useContext, useEffect, useMemo, useState } from "react"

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

export type ListingContextType = {
  selected: number | null
  setSelected: React.Dispatch<React.SetStateAction<number | null>>
}

export const ListingContext = createContext<ListingContextType | null>(null)

export function useListingContext() {
  const context = useContext(ListingContext)
  if (!context) {
    throw new Error("useListingContext must be used within a ListingContext.Provider")
  }
  return context
}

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

  useEffect(() => {
    setLoadedListings(listings)
  }, [listings])

  useEffect(() => {
    socket.on("new-listing", (listing: Listing) => {
      router.refresh()
      //   const newListing = {
      //     ...listing,
      //     start_date: formatDate(listing.start_date),
      //     end_date: formatDate(listing.end_date),
      //     avg_rating: 0,
      //   } as SerializableListingWithReview

      //   console.log("New listing: ", newListing)

      //   const priceInRange =
      //     newListing.price >= (initialMinPrice ?? 0) && newListing.price <= (initialMaxPrice ?? Infinity)
      //   const sizeInRange = newListing.size >= (initialMinSize ?? 0) && newListing.size <= (initialMaxSize ?? Infinity)

      //   const dateInRange =
      //     (!from || new Date(newListing.start_date) <= new Date(from)) &&
      //     (!to || new Date(newListing.end_date) >= new Date(to))

      //   if (!(priceInRange && sizeInRange && dateInRange)) return

      //   console.log("In the filter. Inserting new listing")

      //   let updatedListings = [...loadedListings, newListing]

      //   if (sort === "price") {
      //     updatedListings.sort((a, b) => a.price - b.price)
      //   } else if (sort === "size") {
      //     updatedListings.sort((a, b) => a.size - b.size)
      //   } else {
      //     updatedListings.sort((a, b) => b.avg_rating - a.avg_rating)
      //   }

      //   setLoadedListings(updatedListings)
    })

    socket.on("connect_error", (err: any) => {
      console.error("Connection failed:", err.message)
    })

    return () => {
      socket.off("new-listing")
      socket.off("connect_error")
      console.log("Disconnecting from socket")
    }
  }, [loadedListings, initialMinPrice, initialMaxPrice, initialMinSize, initialMaxSize, from, to, radius, sort])

  /* selected listing for ListingContext */
  const [selected, setSelected] = useState<number | null>(null)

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
    <ListingContext.Provider value={{ selected, setSelected }}>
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
        <Map center={defaultCentre} listings={loadedListings} distanceFilter={distanceFilter} />
      </div>
    </ListingContext.Provider>
  )
}
