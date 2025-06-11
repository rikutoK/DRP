"use client"

import { hostDecision } from "@/app/actions/bookings"
import Modal from "@/app/ui/Modal"

import { useRouter } from "next/navigation"
import { useState } from "react"

export default function InspectPending({ bookingId, renterName }: { bookingId: number; renterName: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function decide(ok: boolean) {
    setLoading(true)
    await hostDecision(bookingId, ok)
    setLoading(false)
    setOpen(false)
    router.refresh()
  }

  return (
    <>
      {/* trigger */}
      <button className="btn btn-outline btn-xs" onClick={() => setOpen(true)}>
        View
      </button>

      {/* modal to view pending booker's info */}
      {open && (
        <Modal>
          <div className="flex flex-col gap-6">
            <h3 className="text-xl font-semibold">Booking request</h3>

            <p className="text-base">
              Renter: <strong>{renterName}</strong>
            </p>

            <div className="flex justify-end gap-4 mt-4">
              <button className="btn btn-success text-base px-6" disabled={loading} onClick={() => decide(true)}>
                Accept
              </button>
              <button className="btn btn-error text-base px-6" disabled={loading} onClick={() => decide(false)}>
                Reject
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
