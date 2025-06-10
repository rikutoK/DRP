import { type BookedListing } from "@/lib/types"

export default function HostListingsTable({ listings }: { listings: BookedListing[] }) {
  if (!listings.length) {
    return (
      <div className="text-center mt-8">
        <p>No listings have been created.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {listings.map(l => {
        return (
          <a
            key={l.id}
            href={`/host/listings/${l.id}`}
            className="border-2 border-black rounded-lg p-4 hover:shadow-lg transition block"
          >
            {l.street}, {l.city}
            {l.bookingId && <span className="badge badge-accent ml-2">Booked</span>}
          </a>
        )
      })}
    </div>
  )
}
