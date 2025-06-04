"use client"

import { getCoordinates } from "@/lib/geolocation"

import { useState, useTransition } from "react"

type Centre = { postcode: string; latitude: number; longitude: number }

export default function PostcodeBox({ onCentre, initial = "" }: { onCentre: (c: Centre) => void; initial?: string }) {
  const [pc, setPc] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  async function tryLookup(value: string) {
    if (!value.trim()) return /* Ignore empty */
    start(async () => {
      setError(null)
      const coords = await getCoordinates(value.trim())
      if (coords) {
        onCentre({ postcode: value.trim(), ...coords })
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
        value={pc}
        onChange={e => setPc(e.target.value)}
        onBlur={() => tryLookup(pc)}
        onKeyDown={e => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur()
        }}
        placeholder="e.g. SW7 2AZ"
        className="input input-bordered w-full"
        disabled={pending}
      />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
