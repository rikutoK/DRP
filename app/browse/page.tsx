import ListingsTable from "@/app/browse/ListingsTable.server"
import { getListings } from "@/lib/data"
import { parseFormattedDate } from "@/lib/formatters"
import { getCoordinates } from "@/lib/geolocation"
import { kmBetween } from "@/lib/haversine"
import type { SerializableListing } from "@/lib/types"

import BrowseShell from "./BrowseShell.client"

const DEFAULT_COORDS = { latitude: 51.509865, longitude: -0.118092 }

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = await searchParams

  const postcode = typeof query.pc === "string" && query.pc.length ? query.pc : "SW7 2AZ"

  let radius: number | null = null
  if (typeof query.radius === "string") {
    const parsed = Number(query.radius)
    if (!Number.isNaN(parsed) && parsed > 0) {
      radius = parsed
    }
  }

  function iso(d: unknown): d is string {
    return typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)
  }

  const fromStr = iso(query.from) ? query.from : null
  const toStr = iso(query.to) ? query.to : null

  const fromDate: Date | null = fromStr ? new Date(fromStr) : null
  const toDate: Date | null = toStr ? new Date(toStr) : null

  let maxPrice: number | null = null
  if (typeof query.price === "string") {
    const parsed = parseFloat(query.price)
    if (!Number.isNaN(parsed) && parsed >= 0) {
      maxPrice = parsed
    }
  }

  let maxSize: number | null = null
  if (typeof query.size === "string") {
    const parsedSize = parseFloat(query.size)
    if (!Number.isNaN(parsedSize) && parsedSize >= 0) {
      maxSize = parsedSize
    }
  }

  const [rawListings, coords] = await Promise.all([getListings(), getCoordinates(postcode)])

  /* Normalize coords */
  const safeCoords = coords ? { latitude: coords.latitude, longitude: coords.longitude } : DEFAULT_COORDS

  const radiusFiltered =
    radius !== null
      ? rawListings.filter(l => kmBetween(safeCoords.latitude, safeCoords.longitude, l.latitude, l.longitude) <= radius)
      : rawListings

  function listingInDateRange(listing: SerializableListing): boolean {
    // If neither bound was provided, do not filter out anything:
    if (!fromDate && !toDate) return true

    // Parse the listing's human‐readable date strings:
    const start = parseFormattedDate(listing.start_date)
    const end = listing.end_date ? parseFormattedDate(listing.end_date) : start

    // If parsing fails, exclude this listing:
    if (!start || !end) return false

    // If both fromDate and toDate exist, we require:
    //    start ≥ fromDate  &&  end ≤ toDate
    if (fromDate !== null && toDate !== null) {
      return start >= fromDate && end <= toDate
    }
    // If only fromDate exists, require: start ≥ fromDate
    if (fromDate !== null) {
      return start >= fromDate
    }
    // If only toDate exists, require: end ≤ toDate
    return end <= toDate!
  }

  const dateFiltered = radiusFiltered.filter(listingInDateRange)

  const priceFiltered =
    maxPrice !== null ? dateFiltered.filter(l => typeof l.price === "number" && l.price <= maxPrice) : dateFiltered

    const listings =
    maxSize != null ? priceFiltered.filter(l => typeof l.size === "number" && l.size <= maxSize) : priceFiltered
  return (
    <BrowseShell
      initialListings={listings}
      initialCoords={safeCoords}
      postcode={postcode}
      radius={radius}
      from={fromStr}
      to={toStr}
      price={maxPrice}
      size={maxSize}
    >
      <ListingsTable listings={listings} />
    </BrowseShell>
  )
}
