import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import Link from "next/link"
import React from "react"

interface ReviewProps {
  /** The id of the review */
  id: number
  /** The author of the review */
  author: string
  /** The actual text of the review */
  title: string
  /** The actual text of the review */
  text: string
  /** The rating of the review, from 1 to 5 */
  rating: number
  /** The date of the review */
  date: Date
  /** Photos of the review if applicable */
  photos?: string[]
}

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
