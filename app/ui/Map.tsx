"use client"

import type { Listing } from "@/lib/types"

import "leaflet/dist/leaflet.css"
import { useEffect, useRef, useState } from "react"

type MapProps = {
  center: { latitude: number; longitude: number }
  listings: Listing[]
}

const Map: React.FC<MapProps> = ({ center, listings = [] }) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const [leafletLoaded, setLeafletLoaded] = useState(false)
  const [L, setL] = useState<typeof import("leaflet") | null>(null)

  useEffect(() => {
    /* Dynamically import Leaflet on the client only */
    import("leaflet").then(leafletModule => {
      setL(leafletModule)
      setLeafletLoaded(true)
    })
  }, [])

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !L) return

    /* Now L is only on the browser so its safe to use */
    const map = L.map(mapRef.current).setView([center.latitude, center.longitude], 13)

    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    })

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map)

    listings.forEach(listing => {
      L.marker([listing.latitude, listing.longitude])
        .addTo(map)
        .bindPopup(
          `
            <div style="max-width: 200px;">
            <p style="margin: 0;">${listing.street}, ${listing.city}</p>
            <p style="margin: 0;">${listing.postcode}, ${listing.country}</p>
            <p style="margin: 0;">Size: ${listing.size} sqft</p>
            </div>
          `,
        )
    })

    return () => {
      map.remove()
    }
  }, [leafletLoaded, L, center, listings])

  return <div ref={mapRef} style={{ height: "100%", width: "100%" }} id="map" />
}

export default Map
