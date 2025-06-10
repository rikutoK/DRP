"use client"

import { createReviewExamples } from "@/lib/reviews"

import { create } from "domain"
import { useState } from "react"

export default function Page() {
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleClick = async () => {
    try {
      const res = await fetch("/api/drop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })

      const data = await res.json()

      if (!res.ok) throw new Error(data.error || "Unknown error")

      setResult(JSON.stringify(data.result, null, 2))
      setError(null)
    } catch (err: any) {
      setError(err.message)
      setResult(null)
    }
  }

  const handleClickReviews = async () => {
    const res = await fetch("/api/reviewexample", {
      method: "POST",
    })
    setResult("Done")
  }

  const handleClickListings = async () => {
    const res = await fetch("/api/listingexample", {
      method: "POST",
    })
    setResult("Done")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-gray-50">
      <button
        onClick={handleClick}
        className="mt-4 bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition"
      >
        Drop Listings
      </button>
      <button
        onClick={handleClickReviews}
        className="mt-4 bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 transition"
      >
        Create Review Examples
      </button>
      <button
        onClick={handleClickListings}
        className="mt-4 bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 transition"
      >
        Create Listing Examples
      </button>

      {error && <p className="text-red-600 mt-6">{error}</p>}
      {result && (
        <pre className="bg-white shadow-md rounded p-4 mt-6 max-w-4xl w-full overflow-x-auto text-sm whitespace-pre-wrap font-mono">
          {result}
        </pre>
      )}
    </div>
  )
}
