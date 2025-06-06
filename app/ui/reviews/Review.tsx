"use client"

import { formatDate } from "@/lib/formatters"
import { ReviewType } from "@/lib/reviews"

import dayjs from "dayjs"
import relativeTime from "dayjs/plugin/relativeTime"
import React, { useState } from "react"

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

function Review({ id, author, title, text, rating, date, photos, likes }: ReviewProps) {
  dayjs.extend(relativeTime)
  const [liked, setLiked] = useState(false)

  const likeReview = async () => {
    const action = liked ? "unlike" : "like"
    const response = await fetch(`/api/reviews/${action}/${id}`, {
      method: "PUT",
    })
    if (!response.ok) {
      console.error(`Failed to ${action} review with id ${id}`)
      return
    }
    setLiked(!liked)
  }

  return (
    <div key={id} className="p-4 border-2 rounded-lg bg-primary/10 relative">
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
          <div className="carousel carousel-center w-full max-w-2xl">
            {photos.map((href, index) => (
              <div key={index} id={`r${id}-s${index}`} className="carousel-item relative w-full">
                <img src={href} alt={"Review photo"} className="w-full m-auto rounded-lg" />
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
      <div className="w-full text-right">
        <div className="inline-flex text-center items-center gap-2">
          <button className="btn bg-transparent mt-2 " onClick={likeReview} title={liked ? "Unlike" : "Like"}>
            {!liked && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill="#000000"
              >
                <path d="M720-144H264v-480l288-288 32 22q17 12 26 30.5t5 38.5l-1 5-38 192h264q30 0 51 21t21 51v57q0 8-1.5 14.5T906-467L786.93-187.8Q778-168 760-156t-40 12Zm-384-72h384l120-279v-57H488l49-243-201 201v378Zm0-378v378-378Zm-72-30v72H120v336h144v72H48v-480h216Z" />
              </svg>
            )}
            {liked && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill="#5cb97d"
              >
                <path d="M720-144H264v-480l288-288 32 22q18 13 26.5 33t3.5 41l-38 192h264q30 0 51 21t21 51v57q0 8-1.5 14.5T906-467L787-188q-9 20-27 32t-40 12ZM192-624v480H48v-480h144Z" />
              </svg>
            )}
            {liked ? likes + 1 : likes}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Review
