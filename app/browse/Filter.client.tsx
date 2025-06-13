"use client"

import { SortOption, sortOptions } from "@/lib/sortOption"

import DualSlider from "../ui/DualSlider"
import { init } from "next/dist/compiled/webpack/webpack"
import { useRouter, useSearchParams } from "next/navigation"
import { use, useCallback, useEffect, useState, useTransition } from "react"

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

export default function Filter({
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
}: Props) {
  const router = useRouter()
  const qs = useSearchParams()
  const [, startTransition] = useTransition()

  // helper to merge new query params then soft-navigate
  const pushParams = useCallback(
    (patch: Record<string, string | undefined>) => {
      const url = new URL(window.location.pathname, window.location.origin)

      qs.forEach((value, key) => {
        if (!(key in patch)) {
          url.searchParams.set(key, value)
        }
      })

      // Apply our patch (set or delete)
      Object.entries(patch).forEach(([key, value]) => {
        if (value === undefined) {
          url.searchParams.delete(key)
        } else {
          url.searchParams.set(key, value)
        }
      })

      startTransition(() => {
        router.push(url.toString(), { scroll: false })
      })
    },
    [qs, router, startTransition],
  )

  /* Controls whether the filter panel is visible */
  const [open, setOpen] = useState(false)

  const [pcText, setPcText] = useState(postcode)
  const [radiusText, setRadiusText] = useState(
    initialRadius != null && initialRadius >= 0 ? String(initialRadius.toFixed(2)).replace(/\.?0+$/, "") : "",
  )
  const [fromText, setFromText] = useState(initialFrom ?? "")
  const [toText, setToText] = useState(initialTo ?? "")

  const [priceRange, setPriceRange] = useState<number[]>([initialMinPrice ?? minPrice, initialMaxPrice ?? maxPrice])
  useEffect(() => {
    pushParams({
      minPrice: priceRange[0] === minPrice ? undefined : String(priceRange[0]),
      maxPrice: priceRange[1] === maxPrice ? undefined : String(priceRange[1]),
    })
  }, [priceRange, maxPrice, minPrice, pushParams])

  const [sizeRange, setSizeRange] = useState<number[]>([initialMinSize ?? minSize, initialMaxSize ?? maxSize])
  useEffect(() => {
    pushParams({
      minSize: sizeRange[0] === minSize ? undefined : String(sizeRange[0]),
      maxSize: sizeRange[1] === maxSize ? undefined : String(sizeRange[1]),
    })
  }, [sizeRange, maxSize, minSize, pushParams])

  const [sortBy, setSortBy] = useState<SortOption>(sort ?? "price")
  useEffect(() => {
    pushParams({ sort: sortBy })
  }, [sortBy, pushParams])

  function commitPostcode() {
    const clean = pcText.trim().toUpperCase()
    if (clean.length) {
      pushParams({ pc: clean })
    }
  }

  function commitRadius() {
    const n = parseFloat(radiusText)
    // Round to 2 decimals; if < 0 or NaN, clear it
    if (!isNaN(n) && n >= 0) {
      const rounded = Math.round(n * 100) / 100
      pushParams({ radius: String(rounded) })
    } else {
      setRadiusText("")
      pushParams({ radius: undefined })
    }
  }

  function commitRange() {
    pushParams({
      from: fromText || undefined,
      to: toText || undefined,
    })
  }

  function resetFilters() {
    setRadiusText("")
    setFromText("")
    setToText("")
    setPriceRange([minPrice, maxPrice])
    setSizeRange([minSize, maxSize])

    pushParams({
      radius: undefined,
      from: undefined,
      to: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      minSize: undefined,
      maxSize: undefined,
    })
  }

  return (
    <div className="mb-4 py-4 sticky top-0 z-20 bg-white space-y-2 border-b border-gray-200">
      {/* Toggle button */}
      <button type="button" className="btn btn-outline w-full" onClick={() => setOpen(o => !o)}>
        Search Options
        <span className="ml-auto">
          {open ? (
            /* Chevron up */
            <svg className="h-4 w-4 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          ) : (
            /* Chevron down */
            <svg className="h-4 w-4 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-4 pt-2">
          {/* ── Row 1 : Postcode & Distance ───────────────────────────── */}
          <div className="grid grid-cols-2 gap-2">
            {/* Postcode */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Postcode</label>
              <input
                type="text"
                className="input input-bordered w-full uppercase"
                placeholder="SW7 2AZ"
                value={pcText}
                onChange={e => setPcText(e.target.value)}
                onBlur={commitPostcode}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label="Search by postcode"
              />
            </div>

            {/* Distance */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Distance (km)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                className="input input-bordered w-full"
                placeholder="e.g. 2.50"
                value={radiusText}
                onChange={e => {
                  const raw = e.target.value
                  if (/^\d*\.?\d{0,2}$/.test(raw)) {
                    setRadiusText(raw)
                  }
                }}
                onBlur={commitRadius}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label="Filter by distance in kilometres"
              />
            </div>
          </div>

          {/* ── Date Range ────────────────────────────────── */}
          <div className="space-y-1">
            <label className="block text-sm font-medium">Date Range</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className="input input-bordered w-full"
                placeholder="From"
                value={fromText}
                onChange={e => setFromText(e.target.value)}
                onBlur={commitRange}
                aria-label="From date"
              />
              <input
                type="date"
                className="input input-bordered w-full"
                placeholder="To"
                value={toText}
                onChange={e => setToText(e.target.value)}
                onBlur={commitRange}
                aria-label="To date"
              />
            </div>
          </div>

          {/* Price range */}
          <DualSlider
            label="Price (£)"
            min={minPrice}
            max={maxPrice}
            step={(maxPrice - minPrice) / 100}
            range={priceRange}
            setRange={setPriceRange}
          />

          {/* Size range */}
          <DualSlider
            label="Size (sqft)"
            min={minSize}
            max={maxSize}
            step={1}
            range={sizeRange}
            setRange={setSizeRange}
          />

          {/* sort options */}
          <div className="dropdown w-full">
            <div tabIndex={0} role="button" className="btn w-full">
              Sort By: {sortOptions.find(o => o.key === sortBy)?.label}
            </div>
            <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-1 w-full p-2 shadow-sm">
              {sortOptions.map(option => (
                <li key={option.key}>
                  <a
                    onClick={e => {
                      setSortBy(option.key)
                      if (document.activeElement instanceof HTMLElement) {
                        document.activeElement.blur()
                      }
                    }}
                  >
                    {option.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Reset Filters */}
          <button type="button" className="btn btn-outline w-full" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      )}
    </div>
  )
}
