import HostListingsTable from "@/app/host/listings/HostListings.server"
import { getBookedListings } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function HostListings() {
  const hostId = 1
  const myListings = (await getBookedListings()).filter(l => l.host_id === hostId)

  return (
    <div className="p-6 grid gap-4">
      <HostListingsTable listings={myListings} />
    </div>
  )
}
