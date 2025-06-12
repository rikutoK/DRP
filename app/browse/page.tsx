import ListingsTable from "@/app/browse/ListingsTable.server"
import { getListingsWithAvgReview } from "@/lib/data"
import { parseFormattedDate } from "@/lib/formatters"
import { getCoordinates } from "@/lib/geolocation"
import { kmBetween } from "@/lib/haversine"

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

  const [rawListings, coords] = await Promise.all([getListingsWithAvgReview(), getCoordinates(postcode)])

  console.log(rawListings[0].avg_rating)
  /* Normalize coords */
  const safeCoords = coords ? { latitude: coords.latitude, longitude: coords.longitude } : DEFAULT_COORDS

  /* Filters */
  const listings = rawListings.filter(l => {
    /* ---- radius ------------------------------------------------- */
    if (radius !== null && kmBetween(safeCoords.latitude, safeCoords.longitude, l.latitude, l.longitude) > radius)
      return false

    /* ---- date-range -------------------------------------------- */
    if (fromDate || toDate) {
      const start = parseFormattedDate(l.start_date)
      const end = l.end_date ? parseFormattedDate(l.end_date) : start
      if (!start || !end) return false // malformed
      if (fromDate && fromDate < start) return false // "starts after filter"
      if (toDate && end < toDate) return false // "ends before filter"
    }

    /* ---- price -------------------------------------------------- */
    if (maxPrice !== null) {
      const priceValue = typeof l.price === "string" ? parseFloat(l.price) : l.price

      if (Number.isNaN(priceValue) || priceValue > maxPrice) {
        return false
      }
    }

    /* ---- size --------------------------------------------------- */
    if (maxSize !== null) {
      const sizeValue = typeof l.size === "string" ? parseFloat(l.size) : l.size

      if (Number.isNaN(sizeValue) || sizeValue > maxSize) {
        return false
      }
    }

    return true
  })

  return (
    <BrowseShell
      listings={listings}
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
