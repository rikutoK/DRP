"use client"

import { Coordinate } from "@/lib/coordinate"
import type { SerializableListingWithReview } from "@/lib/types"

import { Circle, Icon, LayerGroup, Map as LeafletMap, Marker, type PopupEvent, TileLayer } from "leaflet"
import "leaflet/dist/leaflet.css"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useRef } from "react"

/* ------------------------------------------------------------------
 * Types & Constants
 * ---------------------------------------------------------------- */
export interface MapProps {
  center: { postcode: string; latitude: number; longitude: number }
  listings: SerializableListingWithReview[]
  selected: { id: number; token: number } | null
  distanceFilter?: number
}

Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
})

/* ------------------------------------------------------------------
 * Component
 * ---------------------------------------------------------------- */
export default function Map({ center, listings, selected, distanceFilter }: MapProps) {
  /* Refs that persist across renders without causing rerenders */
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<LeafletMap | null>(null)
  const markerLayerRef = useRef<LayerGroup | null>(null)
  const markerByIdRef = useRef<Record<number, Marker>>({})

  const router = useRouter()

  // track which listing pages we've already prefetched
  const prefetched = useRef<Set<number>>(new Set())

  /* ----------------------------------------------------------------
   * Map initialisation — run exactly once on mount
   * ---------------------------------------------------------------- */

  useEffect(() => {
    if (!containerRef.current) return
    const initialCoords: [number, number] = [center.latitude, center.longitude]
    /* Create map, tile layer, and empty marker layer */
    mapRef.current = new LeafletMap(containerRef.current).setView(initialCoords, 13)
    new TileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(mapRef.current)
    markerLayerRef.current = new LayerGroup().addTo(mapRef.current)

    return () => {
      mapRef.current?.remove()
    }
  }, [center.latitude, center.longitude])

  /* ----------------------------------------------------------------
   * Keep map centred when `center` prop changes
   * ---------------------------------------------------------------- */
  const prevCenter = useRef(center)
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    if (prevCenter.current.latitude !== center.latitude || prevCenter.current.longitude !== center.longitude) {
      map.setView([center.latitude, center.longitude], map.getZoom())
      prevCenter.current = center
    }
  }, [center])

  /* ----------------------------------------------------------------
   * Helper: create popup HTML for a listing
   * ---------------------------------------------------------------- */
  const popupHtml = useCallback(
    (listing: SerializableListingWithReview) => {
      const centreCoord = new Coordinate(center.latitude, center.longitude)
      const km = centreCoord.distanceTo(new Coordinate(listing.latitude, listing.longitude))
      const unit = km < 1 ? "m" : "km"
      const distance = km < 1 ? (km * 1000).toFixed(0) : km.toFixed(2)
      const thumb = listing.photos[0] || "/uploads/placeholder.jpg"

      return `
      <div class="listing-popup bg-white rounded-lg shadow-lg overflow-hidden cursor-pointer transition-transform duration-150 hover:shadow-2xl hover:-translate-y-1 w-[200px]" data-listing-id="${listing.id}">
        <img src="${thumb}" class="w-full h-32 object-cover" alt="Thumbnail for ${listing.street}, ${listing.city}" />
        <div class="pl-2 text-lg">
          <p><span class="font-semibold">${listing.street}, ${listing.postcode}</span></br>
          Size: ${listing.size} sq ft </br>
          ${listing.avg_rating >= 1 ? `Average rating: ${listing.avg_rating}⭐` : "No ratings"}</br>
          Distance: ${distance} ${unit}</p>
        </div>
      </div>`
    },
    [center.latitude, center.longitude],
  )

  /* ----------------------------------------------------------------
   * Refresh markers whenever listings / centre / distanceFilter change
   * ---------------------------------------------------------------- */
  useEffect(() => {
    const map = mapRef.current
    const layer = markerLayerRef.current
    if (!map || !layer) return

    layer.clearLayers()
    markerByIdRef.current = {}

    /* User location marker */
    new Marker([center.latitude, center.longitude], {
      icon: new Icon({
        iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      }),
    })
      .addTo(layer)
      .bindPopup('<div class="text-center text-lg bg-white">You are here</div>')

    /* Distance circle */
    if (distanceFilter) {
      new Circle([center.latitude, center.longitude], {
        radius: distanceFilter * 1000,
        color: "#3b82f6",
        weight: 1,
        opacity: 0.7,
        fill: true,
        fillColor: "#3b82f6",
        fillOpacity: 0.15,
      }).addTo(layer)
    }

    /* Listing markers */
    listings.forEach(listing => {
      const marker = new Marker([listing.latitude, listing.longitude]).addTo(layer).bindPopup(popupHtml(listing))

      markerByIdRef.current[listing.id] = marker
    })

    /* Popup open/close side‑effects */
    const onPopupOpen = (e: PopupEvent) => {
      const card = e.popup.getElement()?.querySelector<HTMLDivElement>(".listing-popup[data-listing-id]")
      if (!card) return

      const id = card.dataset.listingId!
      const listing = document.getElementById(`listingCard${id}`)
      if (listing) {
        const { scrollX, scrollY } = window
        listing.scrollIntoView({ behavior: "smooth", block: "center" })
        window.scroll(scrollX, scrollY)
        listing.classList.add("bg-yellow-500/20")
      }

      /* Prefetch listing page only once per session */
      if (!prefetched.current.has(Number(id))) {
        router.prefetch(`/browse/${id}`)
        prefetched.current.add(Number(id))
      }

      /* Navigate on click */
      card.addEventListener(
        "click",
        () => {
          router.push(`/browse/${id}`)
        },
        { once: true },
      )
    }

    const onPopupClose = (e: PopupEvent) => {
      const id = e.popup.getElement()?.querySelector<HTMLDivElement>(".listing-popup[data-listing-id]")
        ?.dataset.listingId
      if (id) document.getElementById(`listingCard${id}`)?.classList.remove("bg-yellow-500/20")
    }

    map.on("popupopen", onPopupOpen)
    map.on("popupclose", onPopupClose)
    return () => {
      map.off("popupopen", onPopupOpen)
      map.off("popupclose", onPopupClose)
    }
  }, [center, listings, distanceFilter, popupHtml, router])

  /* ----------------------------------------------------------------
   * When `selected` prop changes, pan & open popup
   * ---------------------------------------------------------------- */
  useEffect(() => {
    if (!selected) return
    const map = mapRef.current
    const marker = markerByIdRef.current[selected.id]
    if (map && marker) {
      map.setView(marker.getLatLng(), map.getZoom(), { animate: true })
      marker.openPopup()
    }
  }, [selected])

  /* ---------------------------------------------------------------- */
  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
}
