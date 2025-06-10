import { getBookingForListing, getListings } from "@/lib/data"

export default async function HostListings() {
  const hostId = 1
  const my = (await getListings()).filter(l => l.host_id === hostId)

  return (
    <div className="p-6 grid gap-4">
      {await Promise.all(
        my.map(async l => {
          const booked = await getBookingForListing(l.id)
          return (
            <a
              key={l.id}
              href={`/host/listings/${l.id}`}
              className="border-2 border-black rounded-lg p-4 hover:shadow-lg transition block"
            >
              {l.street}, {l.city}
              {booked && <span className="badge badge-accent ml-2">Booked</span>}
            </a>
          )
        }),
      )}
    </div>
  )
}
