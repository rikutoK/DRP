"use client";

import { hostDecision } from "@/app/actions/bookings";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type InspectPendingProps = {
  id: number;
  renter_name: string;
  booking_start: string;
  booking_end: string;
  items: string;
  stored_items: string;
  host_notes: string;
};

export default function InspectPending({
  id,
  renter_name,
  booking_start,
  booking_end,
  items,
  stored_items,
  host_notes,
}: InspectPendingProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function decide(ok: boolean) {
    setLoading(true);
    await hostDecision(id, ok);
    setLoading(false);
    dialogRef.current?.close();
    router.refresh();
  }

  return (
    <>
      <button
        className="btn btn-outline btn-xs"
        onClick={() => dialogRef.current?.showModal()}
      >
        View
      </button>

      <dialog ref={dialogRef} className="modal modal-middle !m-0 p-0">
        <div className="modal-box w-1/3 h-1/2 max-w-none overflow-y-auto overflow-x-hidden p-6 relative">
          {/* close button */}
          <button
            className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
            onClick={() => dialogRef.current?.close()}
          >
            ✕
          </button>

          <h3 className="text-2xl font-semibold mb-4">Booking request</h3>

          <ul className="text-base space-y-2 break-words">
            <li>
              <strong>Renter:</strong> {renter_name}
            </li>
            <li>
              <strong>Dates:</strong>{" "}
              {booking_start.split("T")[0]} → {booking_end.split("T")[0]}
            </li>
            <li>
              <strong>Items:</strong>{" "}
              {JSON.parse(items || "[]").join(", ")}
            </li>
            <li>
              <strong>Packaging:</strong> {stored_items}
            </li>
            {host_notes && (
              <li>
                <strong>Notes:</strong> {host_notes}
              </li>
            )}
          </ul>

          <div className="flex justify-end gap-4 mt-6">
            <button
              className="btn btn-success px-6 text-base"
              disabled={loading}
              onClick={() => decide(true)}
            >
              Accept
            </button>
            <button
              className="btn btn-error px-6 text-base"
              disabled={loading}
              onClick={() => decide(false)}
            >
              Reject
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
