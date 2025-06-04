"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState, useTransition } from "react"

export default function Filter({ initial }: { initial: number }) {
  const router = useRouter() // Next App Router
  const [text, setText] = useState<string>( // treat field as a string
    initial > 0 ? String(initial) : "", // if initial=0, start empty
  )
  const [, startTransition] = useTransition() // keeps nav non-blocking

  // Helper to soft-navigate when we have a valid number
  function pushRadius(km: number) {
    startTransition(() => {
      router.push(`/browse?radius=${km}`, { scroll: false }) // soft-nav; no reload
    })
  }

  // If the parent ever changes `initial`, update our text accordingly
  useEffect(() => {
    if (initial > 0) {
      setText(String(initial))
    } else {
      setText("")
    }
  }, [initial])

  return (
    <div className="mb-4 sticky top-0 z-10 bg-white">
      <label className="block text-sm font-medium mb-1">Radius (km)</label>

      <input
        type="number"
        min={1}
        max={50}
        step={1}
        value={text}
        onChange={e => {
          // Keep only digits (so no stray "0" prefix)
          // If user clears the field, text becomes "", not "0"
          const raw = e.target.value
          // Optional: enforce that raw contains only digits
          if (/^\d*$/.test(raw)) {
            setText(raw)
          }
        }}
        onBlur={() => {
          // When focus leaves, parse the text to a number and navigate
          const n = parseInt(text, 10)
          if (!isNaN(n) && n > 0) {
            pushRadius(n)
          } else {
            // If the field is empty or invalid, you could:
            // (a) do nothing, or (b) reset to empty / leave radius at zero
            setText("") // clear invalid input
          }
        }}
        onKeyDown={e => {
          if (e.key === "Enter") {
            // Blur → triggers onBlur → navigation if valid
            ;(e.target as HTMLInputElement).blur()
          }
        }}
        className="input input-bordered w-full"
        aria-label="Filter listings by distance in kilometres"
      />
    </div>
  )
}
