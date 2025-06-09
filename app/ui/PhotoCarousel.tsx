"use client"

import React, { use } from "react"

const handleScroll = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, id: string) => {
  e.preventDefault()
  const slide = document.getElementById(id)
  if (!slide) {
    console.error(`Slide with id ${id} not found`)
    return
  }
  slide.scrollIntoView({ behavior: "smooth", block: "nearest" })
}

function PhotoCarousel({ id, photos }: { id: number; photos: string[] }) {
  return (
    <div className="text-center mt-2 p-2 bg-black border rounded-md">
      <div className="carousel carousel-center">
        {photos.map((href, index) => (
          <div key={index} id={`r${id}-s${index}`} className="carousel-item relative w-full">
            <img src={href} alt={"Review photo"} className="max-w-full max-h-full align-middle m-auto rounded-lg" />
            {photos.length > 1 && (
              <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
                <button
                  onClick={e => {
                    handleScroll(e, `r${id}-s${Math.max(0, index - 1)}`)
                  }}
                  className="btn btn-circle"
                >
                  ❮
                </button>
                <button
                  onClick={e => {
                    handleScroll(e, `r${id}-s${Math.min(photos.length - 1, index + 1)}`)
                  }}
                  className="btn btn-circle"
                >
                  ❯
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default PhotoCarousel
