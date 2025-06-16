import ListingsTable from "@/app/browse/ListingsTable.server"
import { ListingsFilter, getListingsWithAvgReview } from "@/lib/data"
import { getCoordinates } from "@/lib/geolocation"

import BrowseShell from "./BrowseShell.client"
import { SortOption, sortOptions } from "@/lib/sortOption"

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const query = await searchParams

  const postcode = typeof query.pc === "string" && query.pc ? query.pc : "SW7 2AZ"
  const radius = typeof query.radius === "string" && !isNaN(Number(query.radius)) ? Number(query.radius) : undefined
  const fromStr = typeof query.from === "string" ? query.from : undefined
  const toStr = typeof query.to === "string" ? query.to : undefined

  const toFinite = (v?: string | string[]) => {
    if (typeof v !== "string") return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  }

  const minPrice = toFinite(query.minPrice)
  const maxPrice = toFinite(query.maxPrice)
  const minSize = toFinite(query.minSize)
  const maxSize = toFinite(query.maxSize)

  const sortBy =
    (typeof query.sort === "string" && sortOptions.some(opt => opt.key === query.sort)
      ? query.sort
      : null) as SortOption | null

  const coords = await getCoordinates(postcode)

  const filters: ListingsFilter = {}
  if (coords) filters.center = { lat: coords.latitude, lng: coords.longitude }
  if (radius != null) filters.radiusKm = radius
  if (minPrice != null) filters.priceMin = minPrice
  if (maxPrice != null) filters.priceMax = maxPrice
  if (minSize != null) filters.sizeMin = minSize
  if (maxSize != null) filters.sizeMax = maxSize
  if (fromStr) filters.startDate = fromStr
  if (toStr) filters.endDate = toStr
  if (sortBy) filters.sortBy = sortBy

  const listings = await getListingsWithAvgReview(filters)

  // Determine full-range bounds for UI sliders
  const allData = await getListingsWithAvgReview()
  const allPrices = allData.map(l => l.price)
  const allSizes = allData.map(l => l.size)
  const uiMinPrice = allPrices.length > 0 ? Math.min(...allPrices) : 0
  const uiMaxPrice = allPrices.length > 0 ? Math.max(...allPrices) : 0
  const uiMinSize = allSizes.length > 0 ? Math.min(...allSizes) : 0
  const uiMaxSize = allSizes.length > 0 ? Math.max(...allSizes) : 0
  const safeCoords = coords
    ? { latitude: coords.latitude, longitude: coords.longitude }
    : { latitude: 51.509865, longitude: -0.118092 }
  return (
    <BrowseShell
      listings={listings}
      initialCoords={safeCoords}
      postcode={postcode}
      radius={radius ?? null}
      from={fromStr ?? null}
      to={toStr ?? null}
      minPrice={uiMinPrice}
      maxPrice={uiMaxPrice}
      initialMinPrice={minPrice ?? uiMinPrice}
      initialMaxPrice={maxPrice ?? uiMaxPrice}
      minSize={uiMinSize}
      maxSize={uiMaxSize}
      initialMinSize={minSize ?? uiMinSize}
      initialMaxSize={maxSize ?? uiMaxSize}
      sort={sortBy ?? null}
    >
      <ListingsTable listings={listings} />
    </BrowseShell>
  )
}
