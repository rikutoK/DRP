import { Review as ReviewType } from "@/lib/reviews"

import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import React from "react"

type ReviewProps = Omit<ReviewType, "listing_id">

// TODO: Include profile picture of the author

function Review({ id, author, title, text, rating, date, photos }: ReviewProps) {
  dayjs.extend(relativeTime)
  return (
    <div key={id} className="p-4 border rounded-lg">
      <div className="flex justify-between items-center mb-2">
        <span className="text-3xl text-left truncate">{author}</span>
        <span className="text-3xl text-right">{"⭐".repeat(Math.max(1, Math.min(rating, 5)))}</span>
      </div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xl text-left truncate">{title}</span>
        <span className="text-base-content/65 text-right ml-1 text-nowrap">{dayjs(date).fromNow()}</span>
      </div>
      <p className="text-justify">{text}</p>
    </div>
    // TODO: Add photos if available (use daisyui carousel component for this?)
  )
}

export default Review
