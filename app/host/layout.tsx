import Link from "next/link"
import type { PropsWithChildren } from "react"

export default function HostLayout({ children }: PropsWithChildren<{}>) {
  return (
    /*  NO h-screen here — we let the parent decide the height  */
    <div className="drawer lg:drawer-open flex flex-col flex-grow">
      <input id="host-drawer" type="checkbox" className="drawer-toggle" />

      {/* Main page area grows & can scroll */}
      <div className="drawer-content flex flex-col flex-grow overflow-auto">{children}</div>

      {/* Sidebar */}
      <div className="drawer-side bg-base-200">
        <label htmlFor="host-drawer" className="drawer-overlay" />
        <ul className="menu p-4 w-80 space-y-2">
          <li>
            <Link href="/host/reviewsDashboard" className="rounded-lg">
              My Reviews
            </Link>
          </li>
          <li>
            <Link href="/host/listings" className="rounded-lg">
              My Listings
            </Link>
          </li>
          <li>
            <Link href="/host/new" className="btn btn-md btn-secondary">
              + New Listing
            </Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
