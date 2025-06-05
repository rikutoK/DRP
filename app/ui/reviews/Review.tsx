"use client"

import { formatDate } from "@/lib/formatters"
import { ReviewType } from "@/lib/reviews"

import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import Image from "next/image"
import React, { Fragment } from "react"

type ReviewProps = Omit<ReviewType, "listing_id">

// TODO: Include profile picture of the author

const handleScroll = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, id: string) => {
  e.preventDefault()
  const slide = document.getElementById(id)
  if (!slide) {
    console.error(`Slide with id ${id} not found`)
    return
  }
  slide.scrollIntoView({ behavior: "smooth", block: "nearest" })
}

function Review({ id, author, title, text, rating, date, photos }: ReviewProps) {
  dayjs.extend(relativeTime)
  return (
    <div key={id} className="p-4 border-2 rounded-lg bg-primary/10 ">
      <div className="flex justify-between items-center mb-2">
        <span className="text-2xl text-left truncate">{author}</span>
        <div className="rating">
          <div className="mask mask-star-2 bg-yellow-500" aria-label="1 star" aria-current={rating == 1}></div>
          <div className="mask mask-star-2 bg-yellow-500" aria-label="2 star" aria-current={rating == 2}></div>
          <div className="mask mask-star-2 bg-yellow-500" aria-label="3 star" aria-current={rating == 3}></div>
          <div className="mask mask-star-2 bg-yellow-500" aria-label="4 star" aria-current={rating == 4}></div>
          <div className="mask mask-star-2 bg-yellow-500" aria-label="5 star" aria-current={rating == 5}></div>
        </div>
      </div>
      <div className="flex justify-between items-center mb-2">
        <span title={title} className="text-lg text-left truncate">
          {title}
        </span>
        <span title={formatDate(date)} className="text-base-content/65 text-right ml-1 text-nowrap">
          {dayjs(date).fromNow()}
        </span>
      </div>
      <p className="">{text}</p>
      {photos.length > 0 && (
        <div className="text-center mt-2 p-2 bg-black border rounded-md">
          <div className="carousel max-w-full">
            {photos.map((href, index) => (
              <div key={index} id={`r${id}-s${index}`} className="carousel-item relative w-full">
                <img
                  src={href}
                  alt={"Review photo"}
                  className="max-w-none max-h-none mx-auto object-cover place-content-center rounded-lg"
                />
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
      )}
    </div>
  )
}

export default Review
