import BackButton from "@/app/ui/Back"
import Navbar from "@/app/ui/Navbar"
import Review from "@/app/ui/Reviews"
import { getListingById } from "@/lib/data"
import { getReviewsForListing } from "@/lib/reviews"

import Link from "next/link"
import { notFound, useRouter } from "next/navigation"

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  /* Simple validity checks */
  if (Number.isNaN(numId)) return notFound()
  const listing = await getListingById(numId)
  if (!listing) return notFound()

  /* Format dates */
  const start = listing.start_date
  const end = listing.end_date

  console.log("Listing:", listing)

  return (
    <div className="flex min-h-screen">
      <div className="w-1/2">
        Put form component here
      </div>
      <div className="w-1/2">
        Put the listing details here
      </div>
    </div>
  )
}
