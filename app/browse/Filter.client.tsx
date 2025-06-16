"use client"

import DualSlider from "@/app/ui/DualSlider"
import { SortOption, sortOptions } from "@/lib/sortOption"

import DateInput from "../ui/DateInput"
import { Slider } from "@mui/material"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef, useState, useTransition } from "react"

/* ------------------------------------------------------------------
 * Props
 * ------------------------------------------------------------------ */
type Props = {
  postcode: string
  initialRadius: number | null
  initialFrom: string | null
  initialTo: string | null
  minPrice: number
  maxPrice: number
  initialMinPrice: number | null
  initialMaxPrice: number | null
  minSize: number
  maxSize: number
  initialMinSize: number | null
  initialMaxSize: number | null
  sort: SortOption | null
}

/* ------------------------------------------------------------------
 * Component
 * ------------------------------------------------------------------ */
export default function Filter(props: Props) {
  const {
    postcode,
    initialRadius,
    initialFrom,
    initialTo,
    minPrice,
    maxPrice,
    initialMinPrice,
    initialMaxPrice,
    minSize,
    maxSize,
    initialMinSize,
    initialMaxSize,
    sort,
  } = props

  const router = useRouter()
  const [, startTransition] = useTransition()

  /* ----------------------------------------------------------------
   * Helper: pushParams (copare shallow equality of URL)
   * ---------------------------------------------------------------- */
  const pushParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const current = new URL(window.location.href)
      const next = new URL(current.href)

      // Copy untouched params
      current.searchParams.forEach((val, key) => {
        if (!(key in patch)) next.searchParams.set(key, val)
      })

      // Apply our patch
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined || value === "") next.searchParams.delete(key)
        else next.searchParams.set(key, value)
      })

      // Bail if nothing actually changed
      if (next.searchParams.toString() === current.searchParams.toString()) return

      startTransition(() => router.push(next.toString(), { scroll: false }))
    },
    [router, startTransition],
  )

  /* ----------------------------------------------------------------
   * UI state
   * ---------------------------------------------------------------- */
  const [open, setOpen] = useState(false)

  /* text inputs */
  const [pcText, setPcText] = useState(postcode)
  const [radiusText, setRadiusText] = useState(
    initialRadius != null && initialRadius >= 0 ? String(Number(initialRadius.toFixed(2))) : "",
  )
  const [fromText, setFromText] = useState(initialFrom ?? "")
  const [toText, setToText] = useState(initialTo ?? "")

  /* slider state */
  const [priceRange, setPriceRange] = useState<number[]>([initialMinPrice ?? minPrice, initialMaxPrice ?? maxPrice])
  const [sizeRange, setSizeRange] = useState<number[]>([initialMinSize ?? minSize, initialMaxSize ?? maxSize])

  /* sort state */
  const [sortBy, setSortBy] = useState<SortOption>(sort ?? "price")

  /* ----------------------------------------------------------------
   * Sync URL
   * ---------------------------------------------------------------- */
  // Price
  useEffect(() => {
    pushParams({
      minPrice: priceRange[0] === minPrice ? undefined : String(priceRange[0]),
      maxPrice: priceRange[1] === maxPrice ? undefined : String(priceRange[1]),
    })
  }, [priceRange, minPrice, maxPrice, pushParams])

  // Size
  useEffect(() => {
    pushParams({
      minSize: sizeRange[0] === minSize ? undefined : String(sizeRange[0]),
      maxSize: sizeRange[1] === maxSize ? undefined : String(sizeRange[1]),
    })
  }, [sizeRange, minSize, maxSize, pushParams])

  // Sort
  useEffect(() => {
    if (sortBy !== (sort ?? "price")) {
      pushParams({ sort: sortBy })
    }
  }, [sortBy, sort, pushParams])

  /* ----------------------------------------------------------------
   * Commit helpers
   * ---------------------------------------------------------------- */
  const commitPostcode = () => {
    const clean = pcText.trim().toUpperCase()
    if (clean) pushParams({ pc: clean })
  }

  const commitRadius = () => {
    const n = parseFloat(radiusText)
    if (!Number.isFinite(n) || n < 0) {
      setRadiusText("")
      pushParams({ radius: undefined })
      return
    }
    pushParams({ radius: String(Math.round(n * 100) / 100) })
  }

  const commitRange: (dates: (string | undefined)[]) => void = dates => {
    const [from, to] = dates
    pushParams({
      from: from,
      to: to,
    })
  }

  const resetFilters = () => {
    setRadiusText("")
    setFromText("")
    setToText("")
    setPriceRange([minPrice, maxPrice])
    setSizeRange([minSize, maxSize])
    setSortBy("price")
    pushParams({
      radius: undefined,
      from: undefined,
      to: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      minSize: undefined,
      maxSize: undefined,
      sort: undefined,
    })
  }

  /* ----------------------------------------------------------------
   * Render
   * ---------------------------------------------------------------- */
  return (
    <div className="mb-4 py-4 sticky top-0 z-20 bg-white space-y-2 border-b border-gray-200">
      {/* Toggle */}
      <button type="button" className="btn btn-outline w-full" onClick={() => setOpen(o => !o)}>
        Search Options
        <span className="ml-auto">
          {open ? (
            <svg className="h-4 w-4" viewBox="0 0 24 24" stroke="currentColor" fill="none">
              <path d="M5 15l7-7 7 7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" stroke="currentColor" fill="none">
              <path d="M19 9l-7 7-7-7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-4 pt-2">
          {/* Row 1 */}
          <div className="flex flex-row place-items-center gap-x-4">
            {/* Postcode */}
            <div className="flex-1/3 space-y-1">
              <label className="block text-sm font-medium">Postcode</label>
              <input
                className="input input-bordered uppercase mb-1"
                placeholder="SW7 2AZ"
                value={pcText}
                onChange={e => setPcText(e.target.value)}
                onBlur={commitPostcode}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              />
            </div>
            {/* Radius */}
            <div className="flex-2/3 space-y-1">
              <label className="block text-sm font-medium">Distance (km)</label>
              <div className="flex flex-row gap-x-4">
                <Slider
                  className="flex-2/3"
                  value={Number(radiusText)}
                  onChange={(_, newValue) => setRadiusText(newValue > 0 ? String(newValue) : "")}
                  onChangeCommitted={commitRadius}
                  valueLabelDisplay="auto"
                  min={0}
                  max={5}
                  step={0.1}
                />
                <input
                  type="number"
                  inputMode="decimal"
                  pattern="[0-9]*\\.?[0-9]*"
                  min={0}
                  step={1}
                  className="input flex-1/3 max-w-min w-full text-sm py-0.5"
                  value={radiusText}
                  onChange={e => {
                    setRadiusText(e.target.value)
                    commitRadius()
                  }}
                  onBlur={e => {
                    setRadiusText(e.target.value)
                    commitRadius()
                  }}
                  onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  aria-label="Distance (km)"
                />
              </div>
            </div>
          </div>

          {/* Date */}
          <DateInput
            callbackFunc={commitRange}
            initialFrom={initialFrom ?? undefined}
            initialTo={initialTo ?? undefined}
            minDate={new Date()}
          />

          {/* Price slider */}
          <DualSlider
            label="Price (£)"
            min={minPrice}
            max={maxPrice}
            step={(maxPrice - minPrice) / 100}
            range={priceRange}
            setRange={setPriceRange}
          />

          {/* Size slider */}
          <DualSlider
            label="Size (sqft)"
            min={minSize}
            max={maxSize}
            step={1}
            range={sizeRange}
            setRange={setSizeRange}
          />

          {/* Sort dropdown */}
          <div className="dropdown w-full">
            <div tabIndex={0} role="button" className="btn w-full">
              Sort By: {sortOptions.find(o => o.key === sortBy)?.label}
            </div>
            <ul className="dropdown-content menu bg-base-100 rounded-box w-full p-2 shadow-sm z-10">
              {sortOptions.map(option => (
                <li key={option.key}>
                  <button
                    type="button"
                    className="w-full text-left"
                    onClick={() => {
                      setSortBy(option.key)
                      if (document.activeElement instanceof HTMLElement) {
                        document.activeElement.blur()
                      }
                    }}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Reset */}
          <button className="btn btn-outline w-full" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      )}
    </div>
  )
}
