"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import React, { useRef } from "react"

const StartButtons: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [pcText, setPcText] = React.useState("")
  const [fromText, setFromText] = React.useState("")
  const [toText, setToText] = React.useState("")
  const [pcError, setPcError] = React.useState(false)
  const [fromError, setFromError] = React.useState(false)
  const [toError, setToError] = React.useState(false)
  const router = useRouter()
  return (
    <div className="inline-flex gap-4">
      <button className="btn btn-md btn-primary" onClick={() => dialogRef.current?.showModal()}>
        I need storage
      </button>
      <dialog ref={dialogRef} className="modal !m-0">
        <div className="modal-box relative w-full max-w-2xl flex gap-4 items-start">
          <button
            className="btn btn-sm btn-circle absolute right-2 top-2"
            onClick={() => {
              dialogRef.current?.close()
            }}
          >
            &#x2715;
          </button>
          <div className="flex items-stretch gap-6 w-full">
            <div className="flex-1 space-y-1">
              <label className="block text-sm font-medium">Postcode</label>
              <input
                type="text"
                className={`input input-bordered w-full uppercase ${pcError ? "input-error" : ""}`}
                placeholder="SW7 2AZ"
                value={pcText}
                onChange={e => setPcText(e.target.value)}
                aria-label="Search by postcode"
              />
            </div>
            <div className="flex-1 space-y-1">
              <label className="block text-sm font-medium">Date Range</label>
              <div className="flex gap-2">
                <input
                  type="date"
                  className={`input input-bordered w-full ${fromError ? "input-error" : ""}`}
                  placeholder="From"
                  value={fromText}
                  onChange={e => setFromText(e.target.value)}
                  aria-label="From date"
                />
                <input
                  type="date"
                  className={`input input-bordered w-full ${toError ? "input-error" : ""}`}
                  placeholder="To"
                  value={toText}
                  onChange={e => setToText(e.target.value)}
                  aria-label="To date"
                />
              </div>
            </div>
            <div className="flex flex-1 items-stretch">
              <button
                className="btn btn-md btn-primary h-full w-full"
                onClick={() => {
                  const isPcEmpty = !pcText
                  const isFromEmpty = !fromText
                  const isToEmpty = !toText

                  setPcError(isPcEmpty)
                  setFromError(isFromEmpty)
                  setToError(isToEmpty)

                  if (isPcEmpty || isFromEmpty || isToEmpty) {
                    return
                  }

                  const params = new URLSearchParams({
                    pc: pcText,
                    from: fromText,
                    to: toText,
                  })
                  router.push(`/browse?${params.toString()}`)
                }}
              >
                Search
              </button>
            </div>
          </div>
        </div>
      </dialog>
      <Link href="/host/dashboard" prefetch>
        <button className="btn btn-md btn-secondary">I’ve got space</button>
      </Link>
    </div>
  )
}

export default StartButtons
