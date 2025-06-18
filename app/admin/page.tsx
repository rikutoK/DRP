"use client"

import { createReviewExamples } from "@/lib/reviews"

import { create } from "domain"
import { useState } from "react"

export default function Page() {
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [disabled, setDisabled] = useState<boolean>(false)

  const handleClick = async () => {
    try {
      setDisabled(true)
      const res = await fetch("/api/drop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      setDisabled(false)
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || "Unknown error")

      setResult(JSON.stringify(data.result, null, 2))
      setError(null)
    } catch (err: any) {
      setError(err.message)
      setResult(null)
    }
  }

  const handleClickExample = async (endpoint: string) => {
    setResult("Loading... don't click anything yet")
    setDisabled(true)
    const res = await fetch(`/api/${endpoint}example`, {
      method: "POST",
    })
    const code = await res.status
    if (code != 200) setError("An error occured")
    else setResult("Done")
  }

  const handleDelete = async () => {
    const res = await fetch(`/api/deleteFiles`, {
      method: "GET",
    })
    const code = await res.status
    if (code != 200) setError("An error occured")
    else setResult("Done")
  }

  return (
    <div className="flex flex-col *:my-4 items-center justify-center min-h-screen bg-gray-50">
      <button onClick={handleClick} className="btn btn-secondary btn-wide">
        Drop Listings
      </button>
      <button onClick={() => handleClickExample("review")} className="btn btn-primary btn-wide">
        Create Review Examples
      </button>
      <button disabled={disabled} onClick={() => handleClickExample("listing")} className="btn btn-primary btn-wide">
        Create Listing Examples
      </button>
      <button onClick={() => handleDelete()} className="btn btn-primary btn-wide">
        Delete files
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
