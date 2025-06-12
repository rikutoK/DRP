"use client"

import { requestBooking } from "@/app/actions/bookings"

import { useRouter } from "next/navigation"
import { ChangeEvent, FormEvent, useState } from "react"

type BookingFormProps = {
  listingId: number
  pricePerDay: number
  startDate: string
  endDate: string
}

export default function BookingForm({ listingId, pricePerDay, startDate, endDate }: BookingFormProps) {
  const [form, setForm] = useState({
    bookingStart: "",
    bookingEnd: "",
    items: [] as string[],
    storedItems: "",
    hostNotes: "",
  })
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const router = useRouter()

  // Derived total price
  const price =
    form.bookingStart && form.bookingEnd
      ? `£${
          Math.max(
            1,
            Math.ceil((new Date(form.bookingEnd).getTime() - new Date(form.bookingStart).getTime()) / 86_400_000),
          ) * pricePerDay
        }`
      : "—"

  // Generic change handler
  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  // Add items tag on Enter
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      const v = e.currentTarget.value.trim()
      if (v && !form.items.includes(v)) {
        setForm(prev => ({ ...prev, items: [...prev.items, v] }))
      }
      e.currentTarget.value = ""
    }
  }

  function removeItem(item: string) {
    setForm(prev => ({ ...prev, items: prev.items.filter(x => x !== item) }))
  }

  // Submit booking
  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.bookingStart || !form.bookingEnd || !form.storedItems || form.items.length === 0) {
      setError("Please fill in all required fields.")
      return
    }
    try {
      setPending(true)
      setError("")
      await requestBooking(listingId, form.bookingStart, form.bookingEnd, form.items, form.storedItems, form.hostNotes)
      router.push("/browse")
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Booking failed")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="p-6 bg-base-100 rounded-lg shadow-md space-y-4">
      {error && <div className="text-error">{error}</div>}

      {/* Dates */}
      <div className="form-control w-full">
        <label className="label">
          <span className="label-text">Start Date</span>
        </label>
        <input
          type="date"
          name="bookingStart"
          min={startDate}
          max={endDate}
          value={form.bookingStart}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        />
      </div>
      <div className="form-control w-full">
        <label className="label">
          <span className="label-text">End Date</span>
        </label>
        <input
          type="date"
          name="bookingEnd"
          min={form.bookingStart || startDate}
          max={endDate}
          value={form.bookingEnd}
          onChange={handleChange}
          className="input input-bordered w-full"
          required
        />
      </div>

      {/* Items tags */}
      <div className="form-control w-full">
        <label className="label">
          <span className="label-text">What items are you storing? (Enter to add)</span>
        </label>
        <input type="text" onKeyDown={handleKeyDown} placeholder="e.g. Boxes" className="input input-bordered w-full" />
      </div>
      <div className="flex flex-wrap gap-2">
        {form.items.map(item => (
          <span key={item} className="badge badge-outline cursor-pointer" onClick={() => removeItem(item)}>
            {item} ×
          </span>
        ))}
      </div>

      {/* Stored items description */}
      <div className="form-control w-full">
        <label className="label">
          <span className="label-text">How are you packing these?</span>
        </label>
        <input
          name="storedItems"
          value={form.storedItems}
          onChange={handleChange}
          placeholder="Eg 2 large boxes"
          className="input input-bordered w-full"
          required
        />
      </div>

      {/* Host notes */}
      <div className="form-control w-full">
        <label className="label">
          <span className="label-text">Notes for the host (optional)</span>
        </label>
        <textarea
          name="hostNotes"
          rows={3}
          value={form.hostNotes}
          onChange={handleChange}
          className="textarea textarea-bordered w-full"
          placeholder="Fragile items, heavy boxes..."
        />
      </div>

      {/* Price display */}
      <div className="text-lg font-semibold">
        Total price: <span className="text-primary">{price}</span>
      </div>

      {/* Submit */}
      <button type="submit" disabled={pending} className="btn btn-success w-full">
        {pending ? "Booking…" : "Book Now"}
      </button>
    </form>
  )
}
