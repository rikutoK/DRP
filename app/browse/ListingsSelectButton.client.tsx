"use client"

import { SelectionContext } from "@/app/browse/BrowseShell.client"
import { loadSeen } from "@/lib/seen"
import type { SerializableListingWithReview } from "@/lib/types"

import { useContext, useEffect, useState } from "react"

export default function ListingCardClient({
  listing,
  children,
}: {
  listing: SerializableListingWithReview
  children: React.ReactNode
}) {
  const { select } = useContext(SelectionContext)

  const [seen, setSeen] = useState(false)
  useEffect(() => {
    setSeen(loadSeen().has(listing.id))
  }, [listing.id])

  return (
    <div
      id={`listingCard${listing.id}`}
      onClick={() => select(listing)}
      className="
        relative
        border-2 border-black    /* main card border */
        rounded-lg
        px-4 py-2
        transition-shadow duration-150
        hover:shadow-lg hover:-translate-y-1
        cursor-pointer
      "
    >
      {children}

      {/* seen badge */}
      {seen && <span className="badge badge-neutral absolute right-2 top-12 text-xs z-10">(seen)</span>}

      <span className="absolute inset-0" aria-label="Select listing" />
    </div>
  )
}
