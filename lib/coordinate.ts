export class Coordinate {
  latitude: number
  longitude: number

  constructor(latitude: number, longitude: number) {
    this.latitude = latitude
    this.longitude = longitude
  }

  // Calculate distance to another coordinate
  distanceTo(other: Coordinate): number {
    const R = 6371 // Earth's radius in km

    const dLat = this.toRadians(other.latitude - this.latitude)
    const dLon = this.toRadians(other.longitude - this.longitude)

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(this.latitude)) *
        Math.cos(this.toRadians(other.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c // Distance in km
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180)
  }
}
