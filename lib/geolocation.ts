import { Coordinate } from "./coordinate"

export async function getCoordinates(postcode: string): Promise<Coordinate | null> {
  try {
    console.log("Fetching coordinates for postcode:", postcode)
    const response = await fetch(`https://api.postcodes.io/postcodes/${postcode}`)
    const data = await response.json()

    if (data.status === 200 && data.result) {
      return new Coordinate(data.result.latitude, data.result.longitude)
    } else {
      console.error("Postcode not found")
      return null
    }
  } catch (error) {
    console.error("Error fetching postcode data:", error)
    return null
  }
}
