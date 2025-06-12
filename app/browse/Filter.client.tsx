"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"

type Props = {
  postcode: string
  initialRadius: number | null
  initialFrom: string | null
  initialTo: string | null
  initialPrice: number | null
  initialSize: number | null
}

export default function Filter({ postcode, initialRadius, initialFrom, initialTo, initialPrice, initialSize }: Props) {
  const router = useRouter()
  const qs = useSearchParams()
  const [, startTransition] = useTransition()

  /* Controls whether the filter panel is visible */
  const [open, setOpen] = useState(false)

  const [pcText, setPcText] = useState(postcode)
  const [radiusText, setRadiusText] = useState(
    initialRadius != null && initialRadius >= 0 ? String(initialRadius.toFixed(2)).replace(/\.?0+$/, "") : "",
  )
  const [fromText, setFromText] = useState(initialFrom ?? "")
  const [toText, setToText] = useState(initialTo ?? "")
  const [priceText, setPriceText] = useState(
    initialPrice != null && initialPrice >= 0 ? String(initialPrice.toFixed(2)).replace(/\.?0+$/, "") : "",
  )
  const [sizeText, setSizeText] = useState(
    initialSize != null && initialSize >= 0 ? String(initialSize.toFixed(2)).replace(/\.?0+$/, "") : "",
  )

  /* helper to merge new query params then soft-navigate */
  function pushParams(patch: Record<string, string | undefined>) {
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
  }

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

  function commitPrice() {
    const p = parseFloat(priceText)
    if (!isNaN(p) && p >= 0) {
      const rounded = Math.round(p * 100) / 100
      pushParams({ price: String(rounded) })
    } else {
      setPriceText("")
      pushParams({ price: undefined })
    }
  }

  function commitSize() {
    const s = parseFloat(sizeText)
    if (!isNaN(s) && s >= 0) {
      const rounded = Math.round(s * 100) / 100
      pushParams({ size: String(rounded) })
    } else {
      setSizeText("")
      pushParams({ size: undefined })
    }
  }

  function resetFilters() {
    setRadiusText("")
    setFromText("")
    setToText("")
    setPriceText("")
    setSizeText("")

    pushParams({
      radius: undefined,
      from: undefined,
      to: undefined,
      price: undefined,
      size: undefined,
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

          {/* ── Row 3 : Price & Size ───────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-2">
            {/* Max Price (float, up to 2 decimals) */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Max Price (£)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                className="input input-bordered w-full"
                placeholder="e.g. 99.99"
                value={priceText}
                onChange={e => {
                  const raw = e.target.value
                  if (/^\d*\.?\d{0,2}$/.test(raw)) {
                    setPriceText(raw)
                  }
                }}
                onBlur={commitPrice}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label="Filter by maximum price"
              />
            </div>

            {/* Max Size (float up to 2 decimals) */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Max Size (sqft)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                className="input input-bordered w-full"
                placeholder="e.g. 20.00"
                value={sizeText}
                onChange={e => {
                  const raw = e.target.value
                  if (/^\d*\.?\d{0,2}$/.test(raw)) {
                    setSizeText(raw)
                  }
                }}
                onBlur={commitSize}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label="Filter by maximum size"
              />
            </div>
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
