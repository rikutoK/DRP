import Image from "next/image"
import Link from "next/link"
import React from "react"

function Navbar() {
  return (
    <div className="navbar min-h-0 h-10 z-30 bg-base-100 shadow-sm">
      <div className="ml-2 flex-1 flex flex-row place-items-center">
        <Image className="mr-4" src="/logo.png" alt="uStore logo" width={32} height={32} />
        <Link className="btn btn-ghost text-xl" href="/" prefetch>
          uStore
        </Link>
      </div>
      <div className="mr-2 flex-none">
        <button className="btn btn-square btn-ghost mr-4">
          <svg xmlns="http://www.w3.org/2000/svg" height="40px" viewBox="0 -960 960 960" width="40px" fill="#000000">
            <path d="M120-240v-66.67h720V-240H120Zm0-206.67v-66.66h720v66.66H120Zm0-206.66V-720h720v66.67H120Z" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default Navbar
