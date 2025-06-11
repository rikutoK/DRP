import Link from "next/link"
import React from "react"

const StartButtons: React.FC = () => (
  <div className="inline-flex gap-4">
    <Link href="/browse" prefetch>
      <button className="btn btn-md btn-primary">I need storage</button>
    </Link>
    <Link href="/host/dashboard" prefetch>
      <button className="btn btn-md btn-secondary">I’ve got space</button>
    </Link>
  </div>
)

export default StartButtons
