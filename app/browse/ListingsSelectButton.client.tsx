"use client"

import { SelectionContext } from "@/app/browse/BrowseShell.client"
import type { SerializableListing } from "@/lib/types"

import { useContext } from "react"

export default function ListingCardClient({
  listing,
  children,
}: {
  listing: SerializableListing
  children: React.ReactNode
}) {
  const { select } = useContext(SelectionContext)

  return (
    <div
      onClick={() => select(listing)}
      className="
          relative
          border-1 border-black
          rounded-lg
          p-4
          transition-transform transition-shadow duration-150
          hover:shadow-lg hover:-translate-y-1
          cursor-pointer
    "
    >
      {children}

      <span className="absolute inset-0" aria-label="Select listing" />
    </div>
  )
}
