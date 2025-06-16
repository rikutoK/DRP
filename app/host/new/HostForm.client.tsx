"use client"

import { socket } from "@/app/socket"
import { Listing } from "@/lib/types"
import { useRouter } from "next/navigation"
import { ChangeEvent, FormEvent, useState } from "react"

export default function HostForm() {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  const [error, setError] = useState<string | null>(null)

  // Step 1 state
  const [street, setStreet] = useState("")
  const [city, setCity] = useState("")
  const [postcode, setPostcode] = useState("")
  const [country, setCountry] = useState("")
  const [description, setDescription] = useState("")
  const [size, setSize] = useState("")
  const [price, setPrice] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [photos, setPhotos] = useState<File[]>([])

  // Step 2 state
  const [title, setTitle] = useState("")
  const [hostName, setHostName] = useState("")
  const [prohibitedItems, setProhibitedItems] = useState<string[]>([])
  const [sellerBio, setSellerBio] = useState("")

  // Handle photo selection
  const onPhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    setPhotos(Array.from(e.target.files))
  }

  // Add prohibited item on Enter
  const onProhibitedKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const v = e.currentTarget.value.trim()
      if (v && !prohibitedItems.includes(v)) {
        setProhibitedItems(prev => [...prev, v])
      }
      e.currentTarget.value = ""
    }
  }
  const removeProhibited = (item: string) => {
    setProhibitedItems(prev => prev.filter(i => i !== item))
  }

  // Navigation
  const nextStep = () => {
    // Validate step1
    if (!street || !city || !postcode || !country || !description || !size || !price || !startDate || !endDate) {
      setError("Please fill in all required fields on this page.")
      return
    }
    if (photos.length === 0) {
      setError("Please upload at least one photo.")
      return
    }
    setError(null)
    setStep(2)
  }
  const prevStep = () => {
    setError(null)
    setStep(1)
  }

  // Submit handler
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    // Validate step2
    if (!title) {
      setError("Please enter a title for your listing.")
      return
    }
    if (!hostName) {
      setError("Please enter your name.")
      return
    }
    // Build form data
    const formData = new FormData()
    formData.append("street", street)
    formData.append("city", city)
    formData.append("postcode", postcode)
    formData.append("country", country)
    formData.append("description", description)
    formData.append("size", size)
    formData.append("price", price)
    formData.append("startDate", startDate)
    formData.append("endDate", endDate)
    photos.forEach(file => formData.append("photos", file))
    formData.append("title", title)
    formData.append("hostName", hostName)
    formData.append("prohibitedItems", JSON.stringify(prohibitedItems))
    formData.append("sellerBio", sellerBio)

    try {
      const res = await fetch("/api/host/listings", { method: "POST", body: formData })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || "Submission failed")
      }

      const newL: Listing = await res.json()
      socket.emit("new-listing-post", newL)
      console.log("Broadcasting:", newL)

      router.push("/host/listings")
    } catch (err: any) {
      setError(err.message)
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-semibold mb-4">New Listing</h1>
      {error && <div className="mb-4 p-2 bg-red-100 text-red-800 rounded">{error}</div>}

      {step === 1 && (
        <form
          onSubmit={e => {
            e.preventDefault()
            nextStep()
          }}
          className="space-y-6"
        >
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Street</label>
              <input value={street} onChange={e => setStreet(e.target.value)} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium">City</label>
              <input value={city} onChange={e => setCity(e.target.value)} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Postcode</label>
              <input value={postcode} onChange={e => setPostcode(e.target.value)} className="input w-full" required />
            </div>
            <div>
              <label className="block text-sm font-medium">Country</label>
              <input value={country} onChange={e => setCountry(e.target.value)} className="input w-full" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="textarea w-full"
              rows={4}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Size (sqft)</label>
              <input
                type="number"
                min="0"
                value={size}
                onChange={e => setSize(e.target.value)}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Price (£)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={e => setPrice(e.target.value)}
                className="input w-full"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="input w-full"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="input w-full"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">Photos</label>
            <input type="file" multiple accept="image/*" onChange={onPhotoChange} className="mt-1" />
            <p className="text-sm mt-1">{photos.length} photo(s) selected</p>
          </div>

          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary">
              Next
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={onSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium">Listing Title</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="input w-full"
              placeholder="e.g. Secure Climate-Controlled Unit"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Your Name</label>
            <input value={hostName} onChange={e => setHostName(e.target.value)} className="input w-full" required />
          </div>

          <div>
            <label className="block text-sm font-medium">Prohibited Items (press Enter to add)</label>
            <input type="text" onKeyDown={onProhibitedKey} className="input w-full" placeholder="e.g. Liquids" />
            <div className="flex flex-wrap gap-2 mt-2">
              {prohibitedItems.map(item => (
                <span key={item} className="badge badge-outline cursor-pointer" onClick={() => removeProhibited(item)}>
                  {item} ×
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium">About You</label>
            <textarea
              value={sellerBio}
              onChange={e => setSellerBio(e.target.value)}
              className="textarea w-full"
              rows={3}
            />
          </div>

          <div className="flex justify-between">
            <button type="button" onClick={prevStep} className="btn">
              Back
            </button>
            <button type="submit" className="btn btn-success">
              Submit
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
