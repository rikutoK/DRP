/* Server component for listing card */
import ListingCardClient from "@/app/browse/ListingsSelectButton.client"
import type { SerializableListing } from "@/lib/types"

export default function ListingCard({ listing }: { listing: SerializableListing }) {
  const start = listing.start_date
  const end = listing.end_date

  return (
    <ListingCardClient listing={listing}>
      <div>
        {" "}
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
      </div>
    </ListingCardClient>
  )
}
