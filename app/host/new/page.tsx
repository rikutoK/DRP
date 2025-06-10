"use client"

import { useRouter } from "next/navigation"
import { ChangeEvent, FormEvent, useState, useTransition } from "react"

//TODO: Integrate the prohibited item tags, address etc into the
// database

type Stage1 = {
  title: string
  description: string
  size: string
  price: string
  startDate: string
  endDate: string
  photos: File[]
}

type Stage2 = {
  prohibitedItems: string[]
  sellerBio: string
}

export default function HostForm() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [stage1, setStage1] = useState<Stage1>({
    title: "",
    description: "",
    size: "",
    price: "",
    startDate: "",
    endDate: "",
    photos: [],
  })
  const [stage2, setStage2] = useState<Stage2>({
    prohibitedItems: [],
    sellerBio: "",
  })

  /* TODO: Error messages ? */
  const [error, setError] = useState("")

  /* Handler for all the text/number/date inputs on stage 1 of the form by  using
   each input's name attribute to know which piece of state to update */
  function onStage1Change(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target

    /* Make new object copying all of prev and then overrided name */
    setStage1(prev => ({ ...prev, [name]: value }))
  }

  /* Special because e.target.files is a FileList | null type not a string */
  function onPhotosChange(e: ChangeEvent<HTMLInputElement>) {
    const files = e.currentTarget.files
    if (!files) return

    setStage1(prev => ({
      ...prev,
      photos: Array.from(files),
    }))
  }

  function onStage2Change(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setStage2(prev => ({ ...prev, [name]: value }))
  }

  /* Allows the enter key to register a new tag */
  function onProhibitedKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      /* Stop browser's default behaviour of submitting the form */
      e.preventDefault()

      const v = (e.currentTarget.value || "").trim()
      if (v && !stage2.prohibitedItems.includes(v)) {
        /* Only add tag if items not already in list and item non-empty */
        setStage2(prev => ({
          ...prev,
          prohibitedItems: [...prev.prohibitedItems, v],
        }))

        /* Reset the array instance for the new tag */
        e.currentTarget.value = ""
      }
    }
  }

  /* Handler for when the user presses the x button on an existing tag */
  function removeProhibited(item: string) {
    setStage2(prev => ({
      ...prev,
      prohibitedItems: prev.prohibitedItems.filter(x => x !== item),
    }))
  }

  function next() {
    /* Simple front end check that everythings been filled in */

    /* TODO: Make better errors */
    const { title, description, size, price, startDate, endDate, photos } = stage1
    if (!title || !description || !size || !price || !startDate || !endDate) {
      setError("Please fill in all required fields.")
      return
    }

    /* Enforce at least one photo */
    if (photos.length < 1) {
      setError("Please upload at least one image.")
      return
    }

    /* Everythings filled so theres no error, wipe any old error message in
       the state */
    setError("")
    setStep(2)
  }

  function back() {
    setError("")
    setStep(1)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    try {
      const [, startTransition] = useTransition()
      setError("")

      /* Build FormData */
      const formData = new FormData()

      // TODO link form and data
      formData.append("street", "South Kensington")
      formData.append("city", "London")
      formData.append("postcode", stage1.title)
      formData.append("country", "United Kingdom")

      formData.append("description", stage1.description)
      formData.append("size", stage1.size) // still as string
      formData.append("price", stage1.price)
      formData.append("startDate", stage1.startDate)
      formData.append("endDate", stage1.endDate)

      /* Append each File under the field name "photos" */
      stage1.photos.forEach(file => {
        formData.append("photos", file)
      })

      formData.append("prohibitedItems", JSON.stringify(stage2.prohibitedItems))
      formData.append("sellerBio", stage2.sellerBio)

      /* POST without manually setting Content-Type */
      const res = await fetch("/api/host/listings", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) throw new Error(await res.text())

      startTransition(() => router.push("/host/listings"))
      router.refresh() /* force client to fetch fresh RSC payload */
    } catch (err: any) {
      setError(err.message || "Submission failed")
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Host your space</h1>

      {/* Conditionally render error state if error exists right now */}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Conditionally render form on step. Note that in react, state
          changes automatically trigger re-renders */}
      {step === 1 && (
        /* Catch browser's default enter key behaviour to try to move on to
           the next stage instead of trying to submit the form */
        <form
          onSubmit={e => {
            e.preventDefault()
            next()
          }}
        >
          <label>
            Address (title)
            <br />
            <input
              name="title"
              type="text"
              value={stage1.title}
              onChange={onStage1Change}
              style={{ width: "100%", marginBottom: 10 }}
              required
            />
          </label>
          <label>
            Available space description
            <br />
            <textarea
              name="description"
              rows={3}
              value={stage1.description}
              onChange={onStage1Change}
              style={{ width: "100%", marginBottom: 10 }}
              required
            />
          </label>
          <label>
            Size (sqft)
            <br />
            <input
              name="size"
              type="number"
              min="0"
              value={stage1.size}
              onChange={onStage1Change}
              style={{ width: "100%", marginBottom: 10 }}
              required
            />
          </label>
          <label>
            Price <br />
            <input
              name="price"
              type="number"
              min="0"
              value={stage1.price}
              onChange={onStage1Change}
              style={{ width: "100%", marginBottom: 10 }}
              required
            />
          </label>
          <label>
            Available from / to
            <br />
            <input
              name="startDate"
              type="date"
              value={stage1.startDate}
              onChange={onStage1Change}
              style={{ marginRight: 10 }}
              required
            />
            <input name="endDate" type="date" value={stage1.endDate} onChange={onStage1Change} required />
          </label>
          <br />
          <br />
          <label>
            Photos
            <br />
            <input name="photos" type="file" multiple accept="image/*" onChange={onPhotosChange} />
          </label>
          <p>{stage1.photos.length} photo(s) selected</p>

          <button type="button" onClick={next} style={{ padding: "0.5rem 1rem" }}>
            Next
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={submit}>
          <h2>Personal preferences</h2>

          <label>
            Prohibited items (press Enter to add)
            <br />
            <input
              name="prohibitedItems"
              type="text"
              placeholder="e.g. liquids"
              onKeyDown={onProhibitedKey}
              style={{ width: "100%", marginBottom: 10 }}
            />
          </label>
          <div style={{ marginBottom: 10 }}>
            {stage2.prohibitedItems.map(item => (
              <span
                key={item}
                style={{
                  display: "inline-block",
                  padding: "2px 6px",
                  margin: "0 4px 4px 0",
                  background: "#ddd",
                  cursor: "pointer",
                }}
                onClick={() => removeProhibited(item)}
              >
                {item} ×
              </span>
            ))}
          </div>

          <label>
            A bit about you
            <br />
            <input
              name="sellerBio"
              type="text"
              placeholder="e.g. I am a local business owner"
              value={stage2.sellerBio}
              onChange={onStage2Change}
              style={{ width: "100%", marginBottom: 10 }}
            />
          </label>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" onClick={back} style={{ padding: "0.5rem 1rem" }}>
              Back
            </button>
            <button type="submit" style={{ padding: "0.5rem 1rem" }}>
              Submit
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
