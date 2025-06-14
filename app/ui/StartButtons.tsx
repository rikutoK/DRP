"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useCallback, useEffect, useRef, useState } from "react"

type SearchParams = { pc: string; from: string; to: string }

export default function StartButtons() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [pc, setPc] = useState("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [errors, setErrors] = useState<Partial<SearchParams>>({})
  const router = useRouter()

  useEffect(() => {
    router.prefetch("/browse")
  }, [router])

  const openModal = useCallback(() => dialogRef.current?.showModal(), [])
  const closeModal = useCallback(() => dialogRef.current?.close(), [])

  const onSearch = useCallback(() => {
    const newErrors: Partial<SearchParams> = {}
    if (!pc) newErrors.pc = "Required"
    if (!from) newErrors.from = "Required"
    if (!to) newErrors.to = "Required"
    setErrors(newErrors)
    if (Object.keys(newErrors).length) return

    const params = new URLSearchParams({ pc, from, to })
    router.push(`/browse?${params.toString()}`)
    closeModal()
  }, [pc, from, to, router, closeModal])

  return (
    <div className="inline-flex gap-4">
      <button className="btn btn-primary" onClick={openModal}>
        I need storage
      </button>

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box max-w-lg">
          <button className="btn btn-sm btn-circle absolute right-2 top-2" onClick={closeModal}>
            &times;
          </button>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Postcode</label>
              <input
                type="text"
                className={`input w-full ${errors.pc ? "input-error" : ""}`}
                placeholder="SW7 2AZ"
                value={pc}
                onChange={e => setPc(e.target.value.toUpperCase())}
              />
            </div>

            <div>
              <label className="block text-sm font-medium">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  className={`input w-full ${errors.from ? "input-error" : ""}`}
                  value={from}
                  onChange={e => setFrom(e.target.value)}
                />
                <input
                  type="date"
                  className={`input w-full ${errors.to ? "input-error" : ""}`}
                  value={to}
                  onChange={e => setTo(e.target.value)}
                />
              </div>
            </div>

            <button className="btn btn-primary w-full" onClick={onSearch}>
              Search
            </button>
          </div>
        </div>
      </dialog>

      <Link href="/host/listings" prefetch>
        <button className="btn btn-secondary">I’ve got space</button>
      </Link>
    </div>
  )
}
