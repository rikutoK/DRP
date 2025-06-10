import { bookingsForHost, getListings } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function Dashboard() {
  const hostId = 1 // mock host
  const [listings, bookings] = await Promise.all([getListings(), bookingsForHost(hostId)])

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Host dashboard</h1>
      <div className="stats shadow">
        <div className="stat">
          <div className="stat-title">Listings</div>
          <div className="stat-value">{listings.length}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Booked</div>
          <div className="stat-value">{bookings.length}</div>
        </div>
      </div>
    </div>
  )
}
