"use client"

import { Coordinate } from "@/lib/coordinate"
import type { SerializableListingWithReview } from "@/lib/types"
import { loadSeen, markSeen } from "@/lib/seen";
import { Circle, Icon, LayerGroup, Map as LeafletMap, Marker, TileLayer } from "leaflet"
import "leaflet/dist/leaflet.css"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useTransition } from "react"

export type MapProps = {
  center: { postcode: string; latitude: number; longitude: number }
  listings: SerializableListingWithReview[]
  selected: { id: number; token: number } | null
  distanceFilter?: number
}

export default function Map({ center, listings, selected, distanceFilter }: MapProps) {
  const router = useRouter()

  /* NOTE:
     - useRef gives an object whose .current property persists through re-renders
     - Good for storing stuff React doesnt manage.
  */

  /* DOM node for Leaflet */
  const containerRef = useRef<HTMLDivElement>(null)
  /* Mutable refs that survive re-renders without extra state, so that
     Leaflet manages the DOM on its own without causing re-renders for every
     React state change. */
  const mapRef = useRef<LeafletMap | null>(null)
  const markersRef = useRef<LayerGroup | null>(null)
  const markerByIdRef = useRef<Record<number, L.Marker>>({})

  /* Create map once, then destroy on unmount
     NOTE:
     - useEffect(fn, deps) runs fn after the first render (caused by a mount)
     - fn runs after every re-render IF any value in deps array has changed
       since the previous render.
     - If fn returns a function (cleanup function), React calls this function
       before running fn again due to dependency change in re-render or when
       the component is unmounted.
  */

  const initCoords = useRef<[number, number]>([center.latitude, center.longitude])

  useEffect(() => {
    // Only run on mount
    mapRef.current = new LeafletMap(containerRef.current!).setView(initCoords.current, 13)

    new TileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current!)

    markersRef.current = new LayerGroup().addTo(mapRef.current!)

    Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    })

    return () => {
      mapRef.current?.remove() /* Clean up map on unmount */
    }
  }, []) /* Do only once on mount since there are no deps */

  /* Re-centre view only when the center coords change */
  const prevCenterRef = useRef<{ latitude: number; longitude: number } | null>(null)

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    /* If prevCenterRef is null (first mount), or the coords actually changed then
     recenter */
    const prev = prevCenterRef.current

    if (prev === null || prev.latitude !== center.latitude || prev.longitude !== center.longitude) {
      map.setView([center.latitude, center.longitude], map.getZoom())
      prevCenterRef.current = { latitude: center.latitude, longitude: center.longitude }
    }
  }, [center.latitude, center.longitude])

  /* Avoid infinite render loop */
  const routerRef = useRef(router)
  useEffect(() => {
    routerRef.current = router
  }, [router])

  /*  Refresh markers whenever listings OR center change */
  useEffect(() => {
    const seen = loadSeen()
    const map = mapRef.current
    const layer = markersRef.current
    if (!map || !layer) return

    layer.clearLayers()
    markerByIdRef.current = {}

    /* Green marker */
    new Marker([center.latitude, center.longitude], {
      icon: new Icon({
        iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      }),
    })
      .addTo(layer)
      .bindPopup(
        `<div class="text-center text-xs bg-white">
         You are here
       </div>`,
      )

    if (distanceFilter)
      new Circle([center.latitude, center.longitude], {
        radius: distanceFilter * 1000,
        fill: false,
        weight: 2,
        opacity: 0.5,
      }).addTo(layer)

    /* add one marker per listing with  white-card popup */
    listings.forEach(listing => {
      routerRef.current.prefetch(`/browse/${listing.id}`);

      const centreCoord = new Coordinate(center.latitude, center.longitude)
      const km = centreCoord.distanceTo(new Coordinate(listing.latitude, listing.longitude))
      const unit = km < 1 ? "m" : "km"
      const distance = km < 1 ? (km * 1000).toFixed(0) : km.toFixed(2)
      const thumb = listing.photos.length > 0 ? listing.photos[0] : "/uploads/placeholder.jpg"

      const popupHtml = `
      <div
        class="listing-popup bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer
              transition-transform duration-150
              hover:shadow-2xl hover:-translate-y-1 w-[200px]"
        data-listing-id="${listing.id}"
      >
        <img
          src="${thumb}"
          class="w-full h-32 object-cover"
          alt="Thumbnail for ${listing.street}, ${listing.city}"
        />
        <div class="pl-2">
          <p class="font-semibold mt-0">${listing.street}, ${listing.postcode}</p>
          <p>Size: ${listing.size} sq ft </p>
          <p>${listing.avg_rating ? `Average rating: ${listing.avg_rating}⭐` : "No ratings"}</p>
          <p>Distance: ${distance} ${unit}</p>
        </div>
      </div>
    `
      /* choose marker colour */
      const isSeen = seen.has(listing.id)
      const iconUrl = isSeen
        ? "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png"
        : "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png"

      const m = new Marker([listing.latitude, listing.longitude], {
        icon: new Icon({
          iconUrl,
          shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
        }),
      }).addTo(layer).bindPopup(popupHtml)
      markerByIdRef.current[listing.id] = m
    })

    /* Attach a click listener to the popup’s root element so any click inside routes */
    function onPopupOpen(e: L.PopupEvent) {
      const popupEl = e.popup.getElement()
      if (!popupEl) return
      const id = popupEl.querySelector<HTMLDivElement>(".listing-popup[data-listing-id]")?.dataset.listingId
      if (id) {
        const listing = document.getElementById(`listingCard${id}`)
        listing?.scrollIntoView({ behavior: "smooth", block: "center" })
        listing?.classList.add("bg-yellow-500/20")
      }

      routerRef.current.prefetch(`/browse/${id}`) 

      popupEl.addEventListener("click", evt => {
        /* determine which listing id was clicked by finding the closest parent with data-listing-id */
        const card = (evt.target as HTMLElement).closest<HTMLDivElement>(".listing-popup[data-listing-id]")
        if (!card) return

        const id = card.dataset.listingId
        if (id) {
          markSeen(Number(id));
          routerRef.current.push(`/browse/${id}`)
        }
      })
    }

    /* Attach a click listener to the popup’s root element so any click inside routes */
    function onPopupClose(e: L.PopupEvent) {
      const popupEl = e.popup.getElement()
      if (!popupEl) return
      const id = popupEl.querySelector<HTMLDivElement>(".listing-popup[data-listing-id]")?.dataset.listingId
      if (id) {
        const listing = document.getElementById(`listingCard${id}`)
        listing?.classList.remove("bg-yellow-500/20")
      }
    }

    map.on("popupopen", onPopupOpen)
    map.on("popupclose", onPopupClose)

    return () => {
      map.off("popupopen", onPopupOpen)
    }
  }, [center, listings])

  /* When selectedId changes, pan + open popup */
  useEffect(() => {
    if (!selected) {
      return
    }
    const map = mapRef.current
    const marker = markerByIdRef.current[selected.id]
    if (!map || !marker) {
      return
    }

    map.setView(marker.getLatLng(), map.getZoom(), { animate: true })
    marker.openPopup()
  }, [selected])

  /* render container */
  return <div id="map" ref={containerRef} style={{ width: "100%", height: "100%" }} />
}
