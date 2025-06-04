import ListingsTable from "@/app/browse/ListingsTable.server"
import { getListings } from "@/lib/data"
import { getCoordinates } from "@/lib/geolocation"
import { kmBetween } from "@/lib/haversine"

import BrowseShell from "./BrowseShell.client"

/* Notes about structure of the webpage:
  - UI is a tree of components, with root layout (layout.tsx) as server component.
  - "use client" directive means subtree components are rendered on client
  - Each time a client goes to a page e.g. /browse, Nextjs unmounts the last page's
    component tree and mounts the component tree for the new page from scratch.
  - On each request from a client, next/node renders all server components including
    nested server components into the RSC Payload in the browser bundle, 
    which is used to hydrate the streamed html of client subtrees.
  - We cannot import server components inside the client modules, because the
    server imports would be placed into the browser bundle, then, when the client
    tries to render the server component during hydration, it would need to go 
    back to the server breaking the contract of "render every server component first
    before dealing with client components"
  - We therefore use the supported children pattern to get the listingsTable
    into the client shell 
*/

/* Note about hydration:
   - SSR produces plain html as DOM and streams in chunks to browser, so user can
     see content almost immediately because no JavaScript has to download yet
   - Browser fetches React bundle that rendered the page on the server
   - React hydrates client page by attaching the JS event listeners, state etc to 
     the page so it actually does stuff 
*/

const DEFAULT_COORDS = { latitude: 51.509865, longitude: -0.118092 }

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  /* Cookies and searchParams are promises because HTML is streamed by
     nextjs into the browser, so we can resolve the promises asynchronously */
  const query = await searchParams

  /* really simple server side validation with a default postcode value of
     Imperial */
  const postcode = typeof query.pc === "string" && query.pc.length ? query.pc : "SW7 2AZ"
  const radius = Number(query.radius) || 0

  /* Backend fetching of the listings and coordinates */
  const [rawListings, coords] = await Promise.all([getListings(), getCoordinates(postcode)])

  /* Normalize coordinates so we can pass them to the shell */
  const safeCoords = coords ? { latitude: coords.latitude, longitude: coords.longitude } : DEFAULT_COORDS

  /* Server side filters go here */
  const listings =
    radius === 0
      ? rawListings
      : rawListings.filter(l => kmBetween(safeCoords.latitude, safeCoords.longitude, l.latitude, l.longitude) <= radius)

  return (
    /* Call in the shell component to begin streaming some html to the browser */
    <BrowseShell initialListings={listings} initialCoords={safeCoords} postcode={postcode} radius={radius}>
      <ListingsTable listings={listings} />
    </BrowseShell>
  )
}
