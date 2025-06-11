"use server"

import { addBooking, deleteBooking, updateBooking } from "@/lib/data"

import { revalidatePath } from "next/cache"

export async function requestBooking(
  listingId: number,
  bookingStart: string,
  bookingEnd: string,
  items: string[],
  stored: string,
  notes: string,
) {
  await addBooking(listingId, "Alex Demo User", bookingStart, bookingEnd, items, stored, notes)
  revalidatePath("/browse")
}

export async function hostDecision(id: number, ok: boolean) {
  if (ok) {
    /* accept = update status */
    await updateBooking(id)
  } else {
    /* reject = delete */
    await deleteBooking(id)
  }

  revalidatePath("/host/listings")
  revalidatePath("/browse")
}
