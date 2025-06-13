import type { BookedListing } from "@/lib/types"

import ChatModal from "./ChatModal.client"
import InspectPending from "./InspectPending.client"

export default function HostListingsTable({ listings }: { listings: BookedListing[] }) {
  if (!listings.length) {
    return <p className="text-center mt-8">No listings have been created.</p>
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {listings.map(l => {
        /* status badge */
        const badge =
          l.status === "pending" ? (
            <span className="badge">Pending</span>
          ) : l.status === "accepted" ? (
            <span className="badge badge-accent">Booked</span>
          ) : null

        return (
          <div
            key={l.id}
            className="card border-2 border-black transition
                       hover:shadow-lg hover:-translate-y-1
                       duration-150"
          >
            <div className="card-body p-4">
              {/* header */}
              <div className="flex items-center justify-between">
                <h2 className="card-title">
                  {l.postcode}, {l.city}
                </h2>
                {badge}
              </div>

              {/* host-submitted details */}
              <ul className="text-sm space-y-1">
                <li>Size: {l.size} sqft</li>
                <li>Price: £{l.price} / day</li>
                <li>
                  Dates: {l.start_date} – {l.end_date}
                </li>
              </ul>

              {/* action zone stuff */}
              <div className="flex items-center justify-between mt-2">
                {(l.status === "pending" || l.status === "accepted") && <ChatModal renterName={l.renter_name!} />}

                {l.status === "pending" && (
                  <InspectPending
                    id={l.bookingId!}
                    renter_name={l.renter_name!}
                    booking_start={l.start!}
                    booking_end={l.end!}
                    items={l.items!}
                    stored_items={l.stored_items!}
                    host_notes={l.host_notes!}
                  />
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
