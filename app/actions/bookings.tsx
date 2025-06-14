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
  console.time('addBooking');
  await addBooking(listingId, "Alex", bookingStart, bookingEnd, items, stored, notes)
  console.timeEnd('addBooking');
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
