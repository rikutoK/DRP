"use client"

import { submitBooking } from "@/app/actions/bookings"
import DateInput from "@/app/ui/DateInput"
import dayjs from "dayjs"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

export type BookingFormProps = {
  listingId: number
  pricePerDay: number
  startDate: string
  endDate: string
}

export default function BookingForm({ listingId, pricePerDay, startDate, endDate }: BookingFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  // form model
  const [bookingStart, setBookingStart] = useState("")
  const [bookingEnd, setBookingEnd] = useState("")
  const [items, setItems] = useState<string[]>([])
  const [storedItems, setStoredItems] = useState("")
  const [hostNotes, setHostNotes] = useState("")

  // derived total price
  const totalDays =
    bookingStart && bookingEnd
      ? Math.max(1, dayjs(bookingEnd).diff(dayjs(bookingStart), "day") + 1 || 0)
      : 0
  const totalPrice = totalDays * pricePerDay

  /* ------------------------------------------------------------------ */
  const addItem = (value: string) => {
    const v = value.trim()
    if (v && !items.includes(v)) setItems(prev => [...prev, v])
  }

  const removeItem = (value: string) => setItems(prev => prev.filter(i => i !== value))

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!bookingStart || !bookingEnd || !storedItems || items.length === 0) {
      setError("Please fill in all required fields.")
      return
    }

    startTransition(async () => {
      try {
        setError(null)
        await submitBooking(listingId, bookingStart, bookingEnd, items, storedItems, hostNotes)

        // Decide redirect target
        if (window.history.length > 1) {
          router.back()
        } else {
          router.push("/browse")
        }
      } catch (err: any) {
        setError(err.message ?? "Booking failed.")
      }
    })
  }

  const commitRange: (dates: (string | undefined)[]) => void = (dates) => {
    const [from, to] = dates
    setBookingStart(from || "")
    setBookingEnd(to || "")
  }

  /* ------------------------------------------------------------------ */
  return (
    <form onSubmit={handleSubmit} className="p-6 bg-base-100 rounded-lg shadow space-y-5">
      {error && <p className="text-error">{error}</p>}

      <DateInput callbackFunc={commitRange} minDate={new Date(startDate)} maxDate={new Date(endDate)}/>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Items (press Enter to add)</span>
        </label>
        <input
          type="text"
          onKeyDown={e => {
            if (e.key === "Enter") {
              e.preventDefault()
              addItem((e.target as HTMLInputElement).value)
              ;(e.target as HTMLInputElement).value = ""
            }
          }}
          className="input input-bordered w-full"
          placeholder="e.g. Suitcases"
        />
      </div>
      {items.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {items.map(item => (
            <span key={item} className="badge badge-outline cursor-pointer" onClick={() => removeItem(item)}>
              {item} ×
            </span>
          ))}
        </div>
      )}

      <div className="form-control">
        <label className="label">
          <span className="label-text">Packing description</span>
        </label>
        <input
          value={storedItems}
          onChange={e => setStoredItems(e.target.value)}
          placeholder="e.g. 2 large boxes"
          className="input input-bordered w-full"
          required
        />
      </div>

      <div className="form-control">
        <label className="label">
          <span className="label-text">Notes for host (optional)</span>
        </label>
        <textarea
          rows={3}
          value={hostNotes}
          onChange={e => setHostNotes(e.target.value)}
          className="textarea textarea-bordered w-full"
        />
      </div>

      <div>{startDate} and {endDate}</div>
      <div className="font-semibold text-lg">Total: {totalDays > 0 ? `£${totalPrice.toFixed(2)}` : "—"}</div>

      <button type="submit" disabled={isPending} className="btn btn-success w-full">
        {isPending ? "Booking…" : "Book now"}
      </button>
    </form>
  )
}
