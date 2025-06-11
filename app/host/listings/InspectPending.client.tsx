"use client"

import { hostDecision } from "@/app/actions/bookings"
import Modal from "@/app/ui/Modal"

import { useRouter } from "next/navigation"
import { useRef, useState } from "react"

export default function InspectPending({ bookingId, renterName }: { bookingId: number; renterName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function decide(ok: boolean) {
    setLoading(true)
    await hostDecision(bookingId, ok) // flips or deletes row
    router.refresh() // refresh list
    dialogRef.current?.close()
  }

  return (
    <>
      {/* trigger */}
      <button className="btn btn-outline btn-xs" onClick={() => dialogRef.current?.showModal()}>
        Inspect booking
      </button>

      {/* modal */}
      <dialog ref={dialogRef} className="modal !m-0">
        <div className="modal-box w-80">
          <h3 className="font-bold text-lg mb-4">Booking request</h3>
          <p className="mb-6">
            Renter: <strong>{renterName}</strong>
          </p>

          <div className="flex justify-end gap-2">
            <button className="btn btn-success btn-sm" disabled={loading} onClick={() => decide(true)}>
              Accept
            </button>
            <button className="btn btn-error btn-sm" disabled={loading} onClick={() => decide(false)}>
              Reject
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
