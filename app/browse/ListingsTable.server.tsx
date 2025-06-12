import type { SerializableListing, SerializableListingWithReview } from "@/lib/types"

/* We seperate the listings into a server component because it needs no event
   listeners, so would need no hydration on client. Rendering it on the server
   and then shipping to client as finished html means it reduces bundle size
   improving efficiency on client.

   Its also good since we have server side processing of listings.
*/

import RenterListingCard from "../ui/RenterListingCard"

export default function ListingsTable({ listings }: { listings: SerializableListingWithReview[] }) {
  if (!listings.length) {
    return (
      <div className="text-center mt-8">
        <p>No listings found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {listings.map(l => (
        <RenterListingCard key={l.id} listing={l} />
      ))}
    </div>
  )
}
