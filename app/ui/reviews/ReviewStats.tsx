"use client"

import { ReviewStatsType } from "@/lib/reviews"

import React from "react"

type Props = {
  reviewStats: ReviewStatsType
}

function ReviewStats({ reviewStats }: Props) {
  const percentages = reviewStats.ratingCounts.map(count => (count / Math.max(...reviewStats.ratingCounts)) * 100)
  return (
    <div className="flex-1 flex items-center gap-8 border rounded-lg p-6 w-min max-w-min">
      <div className="flex flex-col">
        {percentages.map((value, index) => (
          <div key={index} className="flex-1 inline-flex items-center gap-2">
            <p>{5 - index}</p>
            <progress className="progress progress-warning w-max max-w-64" value={value} max="100"></progress>
          </div>
        ))}
      </div>
      <div className="text-center text-nowrap">
        <p className="text-5xl">{reviewStats.averageRating}</p>
        <p className="text-lg text-base-content/70 block">{reviewStats.totalReviews} reviews</p>
      </div>
    </div>
  )
}

export default ReviewStats
