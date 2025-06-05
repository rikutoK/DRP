// ui/ListingCard.tsx
import type { SerializableListing } from "@/lib/types"

import Link from "next/link"

export default function ListingCard({ listing }: { listing: SerializableListing }) {
  const start = listing.start_date
  const end = listing.end_date

  return (
    <Link
      href={`/browse/${listing.id}`}
      className="block w-full" // ✨ stretches the link box
    >
      <article className="w-full rounded-xl border p-4 shadow hover:shadow-md transition">
        {" "}
        {/* ✨ stretches the card itself */}
        <h3 className="font-semibold">{listing.street}</h3>
        <p className="text-sm text-gray-600 line-clamp-2">{listing.description}</p>
        <p className="mt-2">
          <strong>Available:</strong> {start} – {end}
        </p>
        <p>
          <strong>Price:</strong> £{listing.price}
        </p>
        <p>
          <strong>Size:</strong> {listing.size} sqft
        </p>
      </article>
    </Link>
  )
}
