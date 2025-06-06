"use client"

import Review from "@/app/ui/reviews/Review"
import { ReviewType } from "@/lib/reviews"

import React from "react"
import { Masonry } from "react-plock"

type Props = {
  reviews: ReviewType[]
}

function ReviewGrid({ reviews }: Props) {
  return (
    <Masonry
      items={reviews}
      config={{
        columns: [1, 2, 3, 4],
        gap: [12, 12, 8, 8],
        media: [800, 1200, 1600, 2000],
        useBalancedLayout: true,
      }}
      render={(review, _) => (
        <Review
          key={review.id}
          id={review.id}
          author={review.author}
          title={review.title}
          text={review.text || ""}
          rating={review.rating}
          date={review.date}
          photos={review.photos}
          likes={review.likes}
        />
      )}
    />
  )
}

export default ReviewGrid
