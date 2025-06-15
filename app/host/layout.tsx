"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { PropsWithChildren } from "react"

export default function HostLayout({ children }: PropsWithChildren<{}>) {
  const pathname = usePathname()

  const isReviews = pathname.startsWith("/host/reviews")
  const isListings = pathname.startsWith("/host/listings")

  const activeClass = "bg-base-300 text-base-content/80 pointer-events-none"
  const baseClass = "rounded-lg"

  return (
    <div className="drawer lg:drawer-open flex-grow">
      <input id="host-drawer" type="checkbox" className="drawer-toggle" />

      {/* main content */}
      <div className="drawer-content flex flex-col flex-grow overflow-auto">{children}</div>

      {/* sidebar */}
      <div className="drawer-side bg-base-200">
        <label htmlFor="host-drawer" className="drawer-overlay" />
        <ul className="menu p-4 w-80 space-y-2">
          {/* Home */}
          <li>
            <Link href="/" className="btn btn-sm btn-outline w-full">
              Home
            </Link>
          </li>

          <li>
            <Link href="/host/reviewsDashboard" className={`${baseClass} ${isReviews ? activeClass : ""}`.trim()}>
              My Reviews
            </Link>
          </li>
          <li>
            <Link href="/host/listings" className={`${baseClass} ${isListings ? activeClass : ""}`.trim()}>
              My Listings
            </Link>
          </li>
          <li>
            <Link href="/host/new" className="btn btn-md btn-secondary w-full">
              + New Listing
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
