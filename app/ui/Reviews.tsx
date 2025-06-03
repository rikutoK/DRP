import { Review as ReviewType } from "@/lib/reviews"

import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import Image from "next/image"
import React, { Fragment } from "react"

type ReviewProps = Omit<ReviewType, "listing_id">

// TODO: Include profile picture of the author

function Review({ id, author, title, text, rating, date, photos }: ReviewProps) {
  dayjs.extend(relativeTime)
  return (
    <div key={id} className="p-4 border-2 rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <span className="text-3xl text-left truncate">{author}</span>
        <span className="text-3xl text-right">{"⭐".repeat(Math.max(1, Math.min(rating, 5)))}</span>
      </div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xl text-left truncate">{title}</span>
        <span
          title={date.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
          className="text-base-content/65 text-right ml-1 text-nowrap"
        >
          {dayjs(date).fromNow()}
        </span>
      </div>
      <p className="text-justify">{text}</p>
      {photos.length > 0 && (
        <>
          <div className="carousel w-full mt-2 p-2 border rounded-sm ">
            {photos.map((href, index) => (
              <div key={index} id={`r${id}-s${index}`} className="carousel-item relative w-full">
                <img
                  src={href}
                  alt={"Review photo"}
                  className="max-w-xs max-h-xs mx-auto place-content-center rounded-lg"
                />
                {photos.length > 1 && (
                  <div className="absolute left-5 right-5 top-1/2 flex -translate-y-1/2 transform justify-between">
                    <a href={`#r${id}-s${Math.min(0, index - 1)}`} className="btn btn-circle">
                      ❮
                    </a>
                    <a href={`#r${id}-s${Math.max(photos.length - 1, index + 1)}`} className="btn btn-circle">
                      ❯
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
    // TODO: Add photos if available (use daisyui carousel component for this?)
  )
}

export default Review
