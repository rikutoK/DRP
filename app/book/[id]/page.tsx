import BackButton from "@/app/ui/Back"
import Navbar from "@/app/ui/Navbar"
import Review from "@/app/ui/Reviews"
import { getListingById } from "@/lib/data"
import { getReviewsForListing } from "@/lib/reviews"

import Link from "next/link"
import { notFound, useRouter } from "next/navigation"

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const numId = Number(id)
  /* Simple validity checks */
  if (Number.isNaN(numId)) return notFound()
  const listing = await getListingById(numId)
  if (!listing) return notFound()

  /* Format dates */
  const start = listing.start_date
  const end = listing.end_date

  console.log("Listing:", listing)

  return (
    <>
      <Navbar />
      <div className="mx-36 my-8">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-6xl font-bold">Make a booking</h1>
          <BackButton text="← Back to the listing" />
        </div>
        <hr className="mb-8 border-2 border-gray-300" />
        <div className="flex min-h-[70vh] bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Left side */}
          <div className="w-1/2 p-8 flex flex-col justify-center">
            {/* Replace with your form component */}
            Put form component here
          </div>
          {/* Vertical divider */}
          <div className="w-px bg-gray-300" />
          {/* Right side */}
          <div className="w-1/2 p-8 flex flex-col justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-4">You are booking the following space:</h2>
          <div className="mb-3">
            <span className="font-bold">Address:</span> <span>{listing.postcode || "<Full address goes here>"}</span>
          </div>
          <div className="mb-3">
            <span className="font-bold">Description:</span> <span>{listing.description || "<Description goes here>"}</span>
          </div>
          <div className="mb-3">
            <span className="font-bold">Photos:</span>
            <div className="flex gap-4 mt-2">
              {/* Replace with actual images if available */}
              <div className="w-40 h-28 bg-gray-200 flex items-center justify-center text-gray-500">Placeholder image</div>
              <div className="w-40 h-28 bg-gray-200 flex items-center justify-center text-gray-500">Placeholder image</div>
            </div>
          </div>
          <div className="flex gap-8 mt-4">
            <div>
              <span className="font-bold">Prohibited items:</span>
              <div>{listing.prohibited_items.join(", ")}</div>
            </div>
            <div>
              <span className="font-bold">Available space:</span>
              <div>{listing.size ? `${listing.size} sqft` : "<Space goes here>"}</div>
            </div>
          </div>
          <div className="mt-6 flex gap-8">
            <div>
              <span className="font-bold">Seller Info</span>
              <div className="w-24 h-24 bg-gray-200 flex items-center justify-center text-gray-500 mt-2">Profile Picture</div>
            </div>
            <div>
              <span className="font-bold">Seller Bio</span>
              <div className="mt-2">{listing.seller_bio}</div>
            </div>
          </div>
        </div>
        <div className="flex justify-end mt-8">
          <button className="px-8 py-3 bg-cyan-200 text-black text-2xl rounded shadow hover:bg-cyan-300 transition">Contact</button>
        </div>
      </div>
        </div>
      </div>
    </>
  )
}

//   return (
//     <div className="flex min-h-screen">
//       <div className="w-1/2">
//         Put form component here
//       </div>
//       <div className="w-1/2">
//         {/* Back button */}
//         <BackButton text="← Back to all listings" />
//         {/* Title */}
//         <h1 className="my-6 text-5xl">{listing.street}</h1>

//         {/* Top section: description + gallery */}
//         <div className="flex gap-8 mb-8">
//           {/* Left: Description & details */}
//           <div className="flex-1">
//             <p className="mb-4 text-lg">{listing.description}</p>
//             <ul className="list-none p-0 mt-4 *:text-lg">
//               <li>
//                 <strong>Available:</strong> {start} – {end}
//               </li>
//               <li></li>
//               <li>
//                 <strong>Size:</strong> {listing.size} sqft
//               </li>
//             </ul>
//             <div className="flex *:m-4 ">
//               <p className="place-content-center text-3xl">£{listing.price}</p>
//               <Link href={`/book/${listing.id}`} passHref>
//                 <button className="px-6 py-3 btn btn-primary btn-lg" >Book / Contact</button>
//               </Link>
//             </div>
//           </div>
//           {/* TODO: Fix photos in database and place photo gallery here */}
//           <div className="flex items-center justify-center w-80 h-64 bg-gray-200 text-gray-500">
//             [ Photo gallery placeholder ]
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }
