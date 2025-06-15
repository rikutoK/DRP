import HostListingsTable from "@/app/host/listings/HostListings.server"
import { getBookedListings } from "@/lib/data"

export const dynamic = "force-dynamic"

export default async function HostListings() {
  const host_name = "Rachel"
  const myListings = await getBookedListings(host_name)

  return (
    <div className="p-6 grid gap-4">
      <HostListingsTable listings={myListings} />
    </div>
  )
}
