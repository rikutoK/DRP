"use client"

import { Coordinate } from "@/lib/coordinate"
import type { Listing } from "@/lib/types"

import { getCoordinates } from "../../lib/geolocation"
import "leaflet/dist/leaflet.css"
import { useEffect, useRef, useState } from "react"

type MapProps = {
  postcode: string
  listings: Listing[]
}

const Map: React.FC<MapProps> = ({ postcode, listings = [] }) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const [leafletLoaded, setLeafletLoaded] = useState(false)
  const [L, setL] = useState<typeof import("leaflet") | null>(null)

  const [coord, setCoord] = useState<Coordinate>(new Coordinate(51.5074, -0.1278))

  useEffect(() => {
    /* Dynamically import Leaflet on the client only */
    import("leaflet").then(leafletModule => {
      setL(leafletModule)
      setLeafletLoaded(true)
    })
  }, [])

  useEffect(() => {
    async function fetchCoordinates() {
      if (!postcode) return

      const coordinates = await getCoordinates(postcode)
      if (coordinates) {
        setCoord(new Coordinate(coordinates.latitude, coordinates.longitude))
      } else {
        console.error("Failed to fetch coordinates for postcode:", postcode)
      }
    }

    fetchCoordinates()
  }, [postcode])

  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !L) return

    /* Now L is only on the browser so its safe to use */
    const map = L.map(mapRef.current).setView([coord.latitude, coord.longitude], 13)

    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    })

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map)

    L.marker([coord.latitude, coord.longitude], {
      icon: new L.Icon({
        iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41],
      }),
    })
      .addTo(map)
      .bindPopup(postcode)

    listings.forEach(listing => {
      const temp = coord.distanceTo(new Coordinate(listing.latitude, listing.longitude))
      const unit = temp < 1 ? "m" : "km"
      const distance = temp < 1 ? (temp * 1000).toFixed(0) : temp.toFixed(2)
      const thumbnailUrl = listing.photos.length > 0 ? listing.photos[0] : "/uploads/placeholder.jpg"

      const popupContent = `
    <div class="max-w-[220px] min-h-[220px] flex flex-col items-center">
      <img 
        src="${thumbnailUrl}" 
        alt="Thumbnail"
        class="w-full h-auto mb-2 rounded object-cover"
      />
      <div class="w-full">
        <p class="m-0 font-semibold">${listing.street}, ${listing.city}</p>
        <p class="m-0">${listing.postcode}, ${listing.country}</p>
        <p class="m-0">Size: ${listing.size} sqft</p>
        <p class="m-0">Distance: ${distance} ${unit}</p>
      </div>
    </div>
  `

      L.marker([listing.latitude, listing.longitude]).addTo(map).bindPopup(popupContent)
    })

    return () => {
      map.remove()
    }
  }, [leafletLoaded, L, coord, listings])

  return <div ref={mapRef} style={{ height: "100%", width: "100%" }} id="map" />
}

export default Map
