"use client";

import React, { useState } from "react";

export default function Page() {
  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState<string>("");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);
    setPhotos(filesArray);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);

    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const sizeStr = formData.get("size") as string | null;
    const priceStr = formData.get("price") as string | null;
    const startDate = formData.get("startDate") as Date | null;
    const endDate = formData.get("endDate") as Date | null;

    // Validation
    if (!title || !description || !sizeStr || !priceStr || !startDate || !endDate) {
      setError("Please fill in all fields.");
      return;
    }

    // if (photos.length < 2) {
    //   setError("Please upload at least 2 photos.");
    //   return;
    // }

    const size = Number(sizeStr);
    const price = Number(priceStr);

    if (isNaN(size) || isNaN(price)) {
      setError("Size and Price must be numbers.");
      return;
    }

    // All good - now you can process or send the data
    console.log({
      title,
      description,
      size,
      price,
      startDate,
      endDate,
      photos,
    });

    const res = await fetch('/api/host', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        size,
        price,
        startDate,
        endDate,
      }),
    })

    if (!res.ok) {
      setError('Failed to save listing.')
      return
    }
    
    alert("Listing saved successfully!");

    // on success, redirect back to listings page (or refresh)
    // router.push('/listings')
  };

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Space Listing Form</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <label>
          Title:<br />
          <input name="title" type="text" style={{ width: "100%", marginBottom: 10 }} required />
        </label>

        <label>
          Description of the space:<br />
          <textarea name="description" rows={4} style={{ width: "100%", marginBottom: 10 }} required />
        </label>

        <label>
          Size (area in sqft):<br />
          <input name="size" type="number" min="0" style={{ width: "100%", marginBottom: 10 }} required />
        </label>

        <label>
          Price:<br />
          <input name="price" type="number" min="0" style={{ width: "100%", marginBottom: 10 }} required />
        </label>

        <label>
          Date range available:<br />
          <input name="startDate" type="date" style={{ marginRight: 10 }} required />
          <input name="endDate" type="date" required />
        </label>

        <br /><br />

        <label>
          Photos upload:<br />
          <input
            name="photos"
            type="file"
            multiple
            accept="image/*"
            onChange={handlePhotoChange}
          />
        </label>

        <p>{photos.length} photo(s) selected</p>

        <button type="submit" style={{ padding: "0.5rem 1rem" }}>
          Submit
        </button>
      </form>
    </div>
  );
}