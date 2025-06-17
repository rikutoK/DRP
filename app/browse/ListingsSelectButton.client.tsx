"use client"

import { useListingContext } from "@/app/browse/BrowseShell.client"
import type { SerializableListingWithReview } from "@/lib/types"

import { useContext, useEffect, useRef } from "react"

export default function ListingCardClient({
  listing,
  children,
}: {
  listing: SerializableListingWithReview
  children: React.ReactNode
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const { selected, setSelected } = useListingContext()

  useEffect(() => {
    // Scroll the selected card into view if it is not visible
    if (selected === listing.id && cardRef.current) {
      const { scrollX, scrollY } = window
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" })
      window.scroll(scrollX, scrollY)
    }
  }, [selected, listing.id])

  return (
    <div
      ref={cardRef}
      onClick={() => setSelected(listing.id)}
      className={
        `
          relative
          border-1 border-black
          rounded-lg
          px-4 py-2
          transition-shadow duration-150
          hover:shadow-md hover:-translate-y-1
          cursor-pointer` + (selected === listing.id ? " bg-yellow-500/20" : "")
      }
    >
      {children}

      <span className="absolute inset-0" aria-label="Select listing" />
    </div>
  )
}
