"use client"

import { useEffect, useRef, useState } from "react"

export default function ChatModal({ renterName }: { renterName: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [log, setLog] = useState<string[]>([])
  const [msg, setMsg] = useState("")
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" })
  }, [log])

  function send() {
    if (!msg.trim()) return
    setLog(prev => [...prev, msg.trim()])
    setMsg("")
  }

  return (
    <>
      <button className="btn btn-outline btn-xs" onClick={() => dialogRef.current?.showModal()}>
        Message Renter
      </button>

      <dialog ref={dialogRef} className="modal modal-middle !m-0 p-0">
        <div className="modal-box w-80 h-96 p-5 flex flex-col gap-4 relative">
          {/* close */}
          <button
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            onClick={() => dialogRef.current?.close()}
          >
            ✕
          </button>

          <h3 className="text-xl font-semibold">Chat with&nbsp;{renterName}</h3>

          {/* chat log */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {log.map((m, i) => (
              <div key={i} className="chat chat-end">
                <div className="chat-bubble chat-bubble-primary">{m}</div>
              </div>
            ))}
            <div ref={bottom} />
          </div>

          {/* input */}
          <div className="join w-full">
            <input
              className="input input-bordered join-item flex-1"
              placeholder="Type a message…"
              value={msg}
              onChange={e => setMsg(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
            />
            <button className="btn btn-primary join-item" onClick={send}>
              Send
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
