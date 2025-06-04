"use client"

import { getCoordinates } from "@/lib/geolocation"

import { useRouter, useSearchParams } from "next/navigation"
import { useState, useTransition } from "react"

/* Stores postcode in url as pc to persist */
export default function PostcodeBox() {
  /* Read current URL query (client-side) */
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialPc = searchParams.get("pc") ?? ""
  const [pc, setPc] = useState(initialPc)
  const [error, setError] = useState<string | null>(null)
  const [, start] = useTransition()
  /* wrapping state changing logic in start makes React allow higher-priority
     updates (like typing in input or something) to render first to improve
     UI */

  /* After validation, merge new `pc` into the URL and soft-navigate */
  function commitPostcode(validPc: string) {
    const qs = new URLSearchParams(searchParams)
    qs.set("pc", validPc)

    start(() => router.push(`/browse?${qs.toString()}`, { scroll: false }))
  }

  /* Validate and geocode on blur / Enter */
  async function tryLookup(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed) return /* Ignore empty */
    setError(null)

    start(async () => {
      const coords = await getCoordinates(trimmed)
      if (coords) {
        commitPostcode(trimmed) /* update url */
      } else {
        setError("Unknown / invalid postcode")
      }
    })
  }

  return (
    <div className="mb-4 sticky top-0 z-10 bg-white">
      <label className="block text-sm font-medium mb-1">Re-centre map to postcode</label>

      <input
        type="text"
        placeholder="e.g. SW7 2AZ"
        className="input input-bordered w-full"
        value={pc}
        onChange={e => setPc(e.target.value)}
        /* NOTE: 
          - An element is focused when user typing into it or it's selected
          - Element is blurred when user clicks or tabs away to other element
        */
        onBlur={() => tryLookup(pc)}
        onKeyDown={e => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur()
        }}
        disabled={false}
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
