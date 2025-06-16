"use client"

import ListingCardClient from "@/app/browse/ListingsSelectButton.client"
import type { SerializableListingWithReview } from "@/lib/types"

import SizeIcon from "./SizeIcon"
import UserIcon from "./UserIcon"

function getRealLifeComparison(size: number) {
  if (size >= 0 && size < 1) {
    return <p>A standard placemat, a large hardcover book (when open), a computer keyboard, a large dinner plate.</p>
  } else if (size >= 1 && size < 2) {
    return (
      <p>
        The top of a small microwave, a standard baking sheet, a typical pillow when laid flat, the seat of a dining
        chair.
      </p>
    )
  } else if (size >= 2 && size < 3) {
    return <p>A small doormat, the top of a mini-fridge, the front of a standard dishwasher.</p>
  } else if (size >= 3 && size < 4) {
    return (
      <p>
        A standard welcome mat, the top of a small square card table, the surface area of a standard carry-on suitcase
        laid flat.
      </p>
    )
  } else if (size >= 4 && size < 5) {
    return <p>The top surface of a small, square coffee table, a large poster, the front of a standard oven door.</p>
  } else if (size >= 5 && size < 6) {
    return <p>A small accent rug, the top surface of a small student desk.</p>
  } else if (size >= 6 && size < 7) {
    return <p>The floor space inside a small, square shower stall, the top of a 4-drawer filing cabinet.</p>
  } else if (size >= 7 && size < 8) {
    return <p>The top surface of a standard washing machine or dryer, a small single bathroom vanity top.</p>
  } else if (size >= 8 && size < 9) {
    return <p>The floor area of a very small coat closet, the footprint of a large armchair.</p>
  } else if (size >= 9 && size < 10) {
    return <p>A standard crib mattress, a small two-person tent footprint.</p>
  } else if (size >= 10 && size < 12) {
    return (
      <p>A standard yoga mat laid out flat, the floor space of a very small walk-in closet or a telephone booth.</p>
    )
  } else if (size >= 12 && size < 15) {
    return <p>The floor space inside a small residential elevator cab, a small area rug.</p>
  } else if (size >= 15 && size <= 20) {
    // Note: <= 20 to include 20 sq ft in this category
    return (
      <p>
        The surface area of a standard twin-size mattress, the floor of a small half-bathroom (powder room), a standard
        interior door laid flat.
      </p>
    )
  } else {
    return <p>No specific comparison available for this size range.</p>
  }
}

export default function ListingCard({ listing }: { listing: SerializableListingWithReview }) {
  return (
    <ListingCardClient listing={listing}>
      <div className="flex flex-row">
        <div className="flex-3/4">
          <p className="text-2xl mb-1">{listing.title}</p>
          <p className="text-sm text-base-content/80 line-clamp-2">{listing.description}</p>
          <div className="flex mt-2 items-center gap-2 text-xl">
            <SizeIcon /> {listing.size} sq ft
            <div className="btn btn-ghost btn-circle tooltip tooltip-bottom z-10">
              <div className="tooltip-content">{getRealLifeComparison(listing.size)}</div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="24px"
                viewBox="0 -960 960 960"
                width="24px"
                fill="#B7B7B7"
              >
                {/* question-mark icon path */}
                <path d="M478-240q21 0 35.5-14.5T528-290q0-21-14.5-35.5T478-340q-21 0-35.5 14.5T428-290q0 21 14.5 35.5T478-240Zm-36-154h74q0-33 7.5-52t42.5-52q26-26 41-49.5t15-56.5q0-56-41-86t-97-30q-57 0-92.5 30T342-618l66 26q5-18 22.5-39t53.5-21q32 0 48 17.5t16 38.5q0 20-12 37.5T506-526q-44 39-54 59t-10 73Zm38 314q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
              </svg>
            </div>
            {/* Host info next to icons */}
            <UserIcon className="w-6 h-6" />
            <span className="text-base-content/80 text-lg">{capitalizeFirst(listing.host_name)}</span>
          </div>
        </div>
        <div className="flex-1/4 text-2xl relative">
          {listing.avg_rating >= 1 && (
            <div className="flex flex-row-reverse items-center">
              <div className="rating align">
                <div className="mask mask-star-2 bg-yellow-500" aria-label="1 star" aria-current />
              </div>
              {listing.avg_rating}
            </div>
          )}
          <div className="absolute right-4 bottom-2">
            £{Number(listing.price).toFixed(2)}
            <span className="text-xs">/day</span>
          </div>
        </div>
      </div>
    </ListingCardClient>
  )
}

function capitalizeFirst(str: String) {
  if (str.length === 0) {
    return ""
  }
  return str.charAt(0).toUpperCase() + str.slice(1)
}
