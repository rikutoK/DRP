import Link from "next/link"
import type { PropsWithChildren } from "react"

type LayoutProps = PropsWithChildren<{}>

export default function HostLayout({ children }: LayoutProps) {
  return (
    <div className="drawer lg:drawer-open h-screen">
      <input id="host-drawer" type="checkbox" className="drawer-toggle" />

      {/* Main content */}
      <div className="drawer-content">{children}</div>

      {/* Sidebar menu */}
      <div className="drawer-side bg-base-200">
        <label htmlFor="host-drawer" className="drawer-overlay" />

        <ul className="menu p-4 w-80 space-y-2">
          <li>
            <Link href="/host/dashboard" prefetch className="rounded-lg">
              Dashboard
            </Link>
          </li>
          <li>
            <Link href="/host/listings" prefetch className="rounded-lg">
              My Listings
            </Link>
          </li>

          <li>
            <Link href="/host/new" prefetch className="btn btn-primary btn-block mt-4">
              + New Listing
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
