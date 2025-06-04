export function kmBetween(aLat: number, aLon: number, bLat: number, bLon: number) {
  const R = 6371 // km
  const dLat = (Math.PI / 180) * (bLat - aLat)
  const dLon = (Math.PI / 180) * (bLon - aLon)
  const la = Math.sin(dLat / 2) ** 2
  const lb = Math.sin(dLon / 2) ** 2 * Math.cos((Math.PI / 180) * aLat) * Math.cos((Math.PI / 180) * bLat)
  return 2 * R * Math.asin(Math.sqrt(la + lb))
}
