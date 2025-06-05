"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"

type Props = {
  /* nullable means no filter applied */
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

  /* panel toggle */
  const [open, setOpen] = useState(false)

  /* controlled inputs */
  const [pcText, setPcText] = useState(postcode)
  const [radiusText, setRadiusText] = useState(initialRadius != null && initialRadius > 0 ? String(initialRadius) : "")
  const [fromText, setFromText] = useState(initialFrom ?? "")
  const [toText, setToText] = useState(initialTo ?? "")
  const [priceText, setPriceText] = useState(initialPrice != null && initialPrice >= 0 ? String(initialPrice) : "")
  const [sizeText, setSizeText] = useState(initialSize != null && initialSize >= 0 ? String(initialSize) : "")

  /* helper to merge QS + soft-navigate */
  function pushParams(patch: Record<string, string | undefined>) {
    const url = new URL(window.location.pathname, window.location.origin)
    qs.forEach((v, k) => {
      if (!(k in patch)) url.searchParams.set(k, v)
    })
    Object.entries(patch).forEach(([k, v]) => (v == null ? url.searchParams.delete(k) : url.searchParams.set(k, v)))
    startTransition(() => router.push(url.toString(), { scroll: false }))
  }

  /* commit helpers */
  const commitPostcode = () => {
    const clean = pcText.trim().toUpperCase()
    if (clean) pushParams({ pc: clean })
  }
  const commitRadius = () => {
    const n = parseInt(radiusText, 10)
    pushParams({ radius: !isNaN(n) && n > 0 ? String(n) : undefined })
  }
  const commitRange = () => pushParams({ from: fromText || undefined, to: toText || undefined })
  const commitPrice = () => {
    const p = parseFloat(priceText)
    pushParams({ price: !isNaN(p) && p >= 0 ? String(p) : undefined })
  }
  const commitSize = () => {
    const s = parseFloat(sizeText)
    pushParams({ size: !isNaN(s) && s >= 0 ? String(s) : undefined })
  }
  const resetFilters = () =>
    pushParams({ radius: undefined, from: undefined, to: undefined, price: undefined, size: undefined })

  /* ──────────────────────────────── UI ──────────────────────────────────*/
  return (
    <div className="mb-4 sticky top-0 z-10 bg-white space-y-2 border-b border-gray-200">
      <button type="button" className="btn btn-outline w-full" onClick={() => setOpen(o => !o)}>
        Search Options
        <span className="ml-auto">
          {open ? (
            <svg className="h-4 w-4 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
            </svg>
          ) : (
            <svg className="h-4 w-4 inline-block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </span>
      </button>

      {open && (
        <div className="space-y-4 pt-2">
          {/* ── Row 1 : Postcode & Distance ─────────────────────────────── */}
          <div className="grid grid-cols-2 gap-2">
            {/* Postcode */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Center by Postcode</label>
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
                min={1}
                max={50}
                step={1}
                className="input input-bordered w-full"
                placeholder="e.g. 10"
                value={radiusText}
                onChange={e => /^\d*$/.test(e.target.value) && setRadiusText(e.target.value)}
                onBlur={commitRadius}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                aria-label="Filter by distance in kilometres"
              />
            </div>
          </div>

          {/* ── Date range stays full-width ─────────────────────────────── */}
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
              />
              <input
                type="date"
                className="input input-bordered w-full"
                placeholder="To"
                value={toText}
                onChange={e => setToText(e.target.value)}
                onBlur={commitRange}
              />
            </div>
          </div>

          {/* ── Row 2 : Price & Size ────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-2">
            {/* Price */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Max Price (£)</label>
              <input
                type="number"
                min={0}
                step={0.01}
                className="input input-bordered w-full"
                placeholder="100"
                value={priceText}
                onChange={e => /^\d*\.?\d*$/.test(e.target.value) && setPriceText(e.target.value)}
                onBlur={commitPrice}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              />
            </div>

            {/* Size */}
            <div className="space-y-1">
              <label className="block text-sm font-medium">Max Size (sqft)</label>
              <input
                type="number"
                min={0}
                step={0.1}
                className="input input-bordered w-full"
                placeholder="e.g. 20"
                value={sizeText}
                onChange={e => /^\d*\.?\d*$/.test(e.target.value) && setSizeText(e.target.value)}
                onBlur={commitSize}
                onKeyDown={e => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
              />
            </div>
          </div>

          {/* Reset */}
          <button type="button" className="btn btn-outline w-full" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      )}
    </div>
  )
}
