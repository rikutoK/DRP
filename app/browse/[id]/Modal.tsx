"use client"

import { ReactNode, useRef, useState } from "react"

type BookingModalProps = {
  children?: ReactNode
}

export default function Modal({ children }: BookingModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button className="px-6 py-3 btn btn-primary btn-lg" onClick={() => dialogRef.current?.showModal()}>
        Book / Contact
      </button>
      <dialog ref={dialogRef} className="modal !m-0">
        <div className="modal-box relative w-1/2 max-w-2xl">
          <button
            className="btn btn-sm btn-circle absolute right-2 top-2"
            onClick={() => {
              dialogRef.current?.close()
            }}
          >
            &#x2715;
          </button>
          {children}
        </div>
      </dialog>
    </>
  )
}
