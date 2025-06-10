"use client"

import { ChangeEvent, FormEvent, useState } from "react"

type BookingFormProps = {
  listingId: number
  pricePerDay: number
  startDate: string
  endDate: string
}

type BookingForm = {
  bookingStart: string
  bookingEnd: string
  items: string[]
  storedItems: string
  hostNotes: string
}

/* Note that we need the start and end date so that I can set a min for the
   booking dates */
export default function BookingForm({ listingId, pricePerDay, startDate, endDate }: BookingFormProps) {
  const [booking, setBooking] = useState<BookingForm>({
    bookingStart: "",
    bookingEnd: "",
    items: [],
    storedItems: "",
    hostNotes: "",
  })
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  /* Calculate price if both dates are set. This assumes price input for host
     is per day. CHANGE THIS LATER */
  let price = ""
  if (booking.bookingStart && booking.bookingEnd) {
    const start = new Date(booking.bookingStart)
    const end = new Date(booking.bookingEnd)
    const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))
    price = `£${days * pricePerDay}`
  }

  function onBookingChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target

    /* Make new object copying all of prev and then overrided name */
    setBooking(prev => ({ ...prev, [name]: value }))
  }

  /* Allows the enter key to register a new tag */
  function onItemKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      /* Stop browser's default behaviour of submitting the form */
      e.preventDefault()

      const v = (e.currentTarget.value || "").trim()
      if (v && !booking.items.includes(v)) {
        /* Only add tag if items not already in list and item non-empty */
        setBooking(prev => ({
          ...prev,
          items: [...prev.items, v],
        }))

        /* Reset the array instance for the new tag */
        e.currentTarget.value = ""
      }
    }
  }

  /* Handler for when the user presses the x button on an existing tag */
  function removeItem(item: string) {
    setBooking(prev => ({
      ...prev,
      items: prev.items.filter(x => x !== item),
    }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!booking.bookingStart || !booking.bookingEnd || booking.items.length === 0 || !booking.storedItems) {
      setError("Please fill in all required fields.")
      return
    }
    const formData = new FormData()
    formData.append("listingId", listingId.toString())
    formData.append("renterName", "Alex Demo User")
    formData.append("renterEmail", "demo@example.com")
    formData.append("bookingStart", booking.bookingStart)
    formData.append("bookingEnd", booking.bookingEnd)
    formData.append("storedItems", booking.storedItems)
    formData.append("hostNotes", booking.hostNotes)
    formData.append("items", JSON.stringify(booking.items))

    const res = await fetch("/api/bookings", {
      method: "POST",
      body: formData,
    })

    if (!res.ok) {
      const { error } = await res.json()
      setError(error || "Booking failed")
    } else {
      setSubmitted(true)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <h2 style={{ fontWeight: "bold", fontSize: "1.5rem", marginBottom: 8 }}>Your details</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <label>
        Booking dates :
        <br />
        <input
          name="bookingStart"
          type="date"
          value={booking.bookingStart}
          min={startDate}
          max={endDate}
          onChange={onBookingChange}
          style={{ marginRight: 10 }}
          required
        />
        <input
          name="bookingEnd"
          type="date"
          value={booking.bookingEnd}
          min={booking.bookingStart || startDate}
          max={endDate}
          onChange={onBookingChange}
          required
        />
      </label>

      <label>
        What items are you storing? (Press Enter to add)
        <br />
        <input
          name="items"
          type="text"
          onKeyDown={onItemKey}
          placeholder="e.g. Clothes"
          style={{ width: "100%", marginBottom: 10 }}
        />
      </label>
      <div style={{ marginBottom: 10 }}>
        {booking.items.map(item => (
          <span
            key={item}
            style={{
              display: "inline-block",
              padding: "2px 6px",
              margin: "0 4px 4px 0",
              background: "#ddd",
              cursor: "pointer",
            }}
            onClick={() => removeItem(item)}
          >
            {item} ×
          </span>
        ))}
      </div>

      <label>
        How are you storing these items?
        <br />
        <input
          name="storedItems"
          type="text"
          value={booking.storedItems}
          onChange={onBookingChange}
          placeholder="Eg 2 large boxes, folded bike"
          style={{ width: "100%", marginBottom: 10 }}
          required
        />
      </label>

      <label>
        Notes for the host (Optional)
        <br />
        <input
          name="hostNotes"
          type="text"
          value={booking.hostNotes}
          onChange={onBookingChange}
          placeholder="Eg heavy boxes, fragile items"
          style={{ width: "100%", marginBottom: 10 }}
        />
      </label>

      <div style={{ fontWeight: "bold", marginTop: 16 }}>
        Price for your dates - {price || "<Price (only displays once dates input)>"}
      </div>

      {/* This is a chatgpt button, can change later */}
      <button
        type="submit"
        style={{
          marginTop: 24,
          background: "green",
          color: "black",
          fontSize: "2rem",
          padding: "0.5em 2em",
          border: "none",
          borderRadius: 4,
          cursor: "pointer",
          alignSelf: "flex-end",
        }}
      >
        Book
      </button>
      {submitted && <p style={{ color: "green" }}>Booking submitted!</p>}
    </form>
  )
}
