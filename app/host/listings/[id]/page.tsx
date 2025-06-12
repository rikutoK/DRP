import { getListingById, getPendingByListing } from "@/lib/data"

import { notFound } from "next/navigation"

export default async function HostListing({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const pendingListing = await getPendingByListing(Number(id))

  return <p> TEMP: No pending request.</p>
}

// import { getBookingForListing, getListingById } from "@/lib/data"

// import { notFound } from "next/navigation"

// export default async function HostListing({ params }: { params: Promise<{ id: string }> }) {
//   const { id } = await params
//   const listing = await getListingById(Number(id))

//   /* throws a 404 and renders your app/not-found.tsx */
//   if (!listing) {
//     notFound()
//   }

//   const booking = await getBookingForListing(listing.id)

//   return (
//     <div className="p-6 space-y-4">
//       <h2 className="text-xl font-semibold">
//         {listing.street}, {listing.city}
//       </h2>

//       <div className="border p-4 rounded-lg bg-base-100">
//         <p>Size: {listing.size} sqft</p>
//         <p>Price: £ {listing.price}</p>
//         <p>
//           Dates: {listing.start_date} – {listing.end_date}
//         </p>
//       </div>

//       <h3 className="text-lg font-semibold">Booking</h3>
//       {!booking && <p>No one has booked this space yet.</p>}

//       {booking && (
//         <div className="border-2 border-black rounded-lg p-4 space-y-2">
//           <p>
//             <strong>{booking.renter_name}</strong>
//           </p>
//           <p>Booked at {new Date(booking.requested_at).toLocaleString()}</p>
//         </div>
//       )}
//     </div>
//   )
// }
