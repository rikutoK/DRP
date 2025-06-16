"use client"

import { SelectionContext } from "@/app/browse/BrowseShell.client"
import type { SerializableListingWithReview } from "@/lib/types"

import { useContext } from "react"

export default function ListingCardClient({
  listing,
  children,
}: {
  listing: SerializableListingWithReview
  children: React.ReactNode
}) {
  const { select } = useContext(SelectionContext)

  return (
    <div
      id={`listingCard${listing.id}`}
      onClick={() => select(listing)}
      className="
          relative
          border-1 border-black
          rounded-lg
          px-4 py-2
          transition-shadow duration-150
          hover:shadow-md hover:-translate-y-1
          cursor-pointer"
    >
      {children}

      <span className="absolute inset-0" aria-label="Select listing" />
    </div>
  )
}
