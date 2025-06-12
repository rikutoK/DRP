import ListingsTable from "@/app/browse/ListingsTable.server"
import { getListingsWithAvgReview } from "@/lib/data"
import { parseFormattedDate } from "@/lib/formatters"
import { getCoordinates } from "@/lib/geolocation"
import { kmBetween } from "@/lib/haversine"
import { SortOption, sortOptions } from "@/lib/sortOption"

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

  let initialMinPrice: number | null = null
  if (typeof query.minPrice === "string") {
    const parsed = parseFloat(query.minPrice)
    if (!Number.isNaN(parsed) && parsed >= 0) {
      initialMinPrice = parsed
    }
  }

  let initialMaxPrice: number | null = null
  if (typeof query.maxPrice === "string") {
    const parsed = parseFloat(query.maxPrice)
    if (!Number.isNaN(parsed) && parsed >= 0) {
      initialMaxPrice = parsed
    }
  }

  let initialMinSize: number | null = null
  if (typeof query.minSize === "string") {
    const parsedSize = parseFloat(query.minSize)
    if (!Number.isNaN(parsedSize) && parsedSize >= 0) {
      initialMinSize = parsedSize
    }
  }

  let initialMaxSize: number | null = null
  if (typeof query.maxSize === "string") {
    const parsedSize = parseFloat(query.maxSize)
    if (!Number.isNaN(parsedSize) && parsedSize >= 0) {
      initialMaxSize = parsedSize
    }
  }

  let sort: SortOption | null = query.sort as SortOption | null

  const [rawListings, coords] = await Promise.all([getListingsWithAvgReview(), getCoordinates(postcode)])

  const minPrice = rawListings.length > 0 ? Math.min(...rawListings.map(l => l.price)) : 0
  const maxPrice = rawListings.length > 0 ? Math.max(...rawListings.map(l => l.price)) : 100
  const minSize = rawListings.length > 0 ? Math.min(...rawListings.map(l => l.size)) : 0
  const maxSize = rawListings.length > 0 ? Math.max(...rawListings.map(l => l.size)) : 100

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
    if (initialMinPrice !== null) {
      const priceValue = typeof l.price === "string" ? parseFloat(l.price) : l.price

      if (Number.isNaN(priceValue) || initialMinPrice > priceValue) {
        return false
      }
    }

    if (initialMaxPrice !== null) {
      const priceValue = typeof l.price === "string" ? parseFloat(l.price) : l.price

      if (Number.isNaN(priceValue) || priceValue > initialMaxPrice) {
        return false
      }
    }

    /* ---- size --------------------------------------------------- */
    if (initialMinSize !== null) {
      const sizeValue = typeof l.size === "string" ? parseFloat(l.size) : l.size

      if (Number.isNaN(sizeValue) || initialMinSize > sizeValue) {
        return false
      }
    }

    if (initialMaxSize !== null) {
      const sizeValue = typeof l.size === "string" ? parseFloat(l.size) : l.size

      if (Number.isNaN(sizeValue) || sizeValue > initialMaxSize) {
        return false
      }
    }

    return true
  })

  /* Sort the listings (default to price) */
  const sortBy = (query.sort as SortOption) || "price"
  listings.sort((a, b) => {
    if (sortBy === "price") {
      const priceA = typeof a.price === "string" ? parseFloat(a.price) : a.price
      const priceB = typeof b.price === "string" ? parseFloat(b.price) : b.price
      return priceA - priceB
    } else if (sortBy === "size") {
      const sizeA = typeof a.size === "string" ? parseFloat(a.size) : a.size
      const sizeB = typeof b.size === "string" ? parseFloat(b.size) : b.size
      return sizeA - sizeB
    }
    return 0 // Fallback, should not happen
  })

  return (
    <BrowseShell
      listings={listings}
      initialCoords={safeCoords}
      postcode={postcode}
      radius={radius}
      from={fromStr}
      to={toStr}
      minPrice={minPrice}
      maxPrice={maxPrice}
      initialMinPrice={initialMinPrice}
      initialMaxPrice={initialMaxPrice}
      minSize={minSize}
      maxSize={maxSize}
      initialMinSize={initialMinSize}
      initialMaxSize={initialMaxSize}
      sort={sort}
    >
      <ListingsTable listings={listings} />
    </BrowseShell>
  )
}
