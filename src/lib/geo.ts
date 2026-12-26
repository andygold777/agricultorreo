import type { Farm } from '../types'

const EARTH_KM = 6371
const ROAD_FACTOR = 1.35

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

const KM_TO_MILES = 0.621371

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function haversineMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  return haversineKm(a, b) * KM_TO_MILES
}

export function formatMiles(miles: number): string {
  if (miles < 10) return `${miles.toFixed(1)} mi`
  return `${Math.round(miles)} mi`
}

export function roadKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  return haversineKm(a, b) * ROAD_FACTOR
}

export function roadMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  return roadKm(a, b) * KM_TO_MILES
}

export function routeDistanceKm(farms: Farm[]): number {
  if (farms.length < 2) return 0
  let total = 0
  for (let i = 1; i < farms.length; i += 1) {
    total += roadKm(farms[i - 1], farms[i])
  }
  return total
}

export function routeDistanceMiles(farms: Farm[]): number {
  return routeDistanceKm(farms) * KM_TO_MILES
}

export function driveMinutesForMiles(miles: number): number {
  const roadKmValue = miles / KM_TO_MILES
  return Math.max(1, Math.round((roadKmValue / SAN_JUAN_KMH) * 60))
}

export function formatKm(km: number): string {
  if (km < 10) return `${km.toFixed(1)} km`
  return `${Math.round(km)} km`
}

export function optimizeNearestNeighbor(farms: Farm[]): Farm[] {
  if (farms.length <= 2) return [...farms]
  const remaining = farms.slice(1)
  const ordered = [farms[0]]
  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1]
    let bestIndex = 0
    let bestDistance = Number.POSITIVE_INFINITY
    remaining.forEach((farm, index) => {
      const distance = haversineKm(last, farm)
      if (distance < bestDistance) {
        bestDistance = distance
        bestIndex = index
      }
    })
    ordered.push(remaining.splice(bestIndex, 1)[0])
  }
  return ordered
}

function reverseSegment(path: Farm[], start: number, end: number): void {
  let left = start
  let right = end
  while (left < right) {
    const swap = path[left]
    path[left] = path[right]
    path[right] = swap
    left += 1
    right -= 1
  }
}

function twoOptDelta(path: Farm[], i: number, k: number): number {
  const before = path[i - 1]
  const start = path[i]
  const end = path[k]
  const after = path[k + 1]
  const removed = roadKm(before, start) + (after ? roadKm(end, after) : 0)
  const added = roadKm(before, end) + (after ? roadKm(start, after) : 0)
  return added - removed
}

export function optimizeTwoOpt(farms: Farm[]): Farm[] {
  if (farms.length < 3) return [...farms]
  const path = [...farms]
  let improved = true
  while (improved) {
    improved = false
    for (let i = 1; i < path.length - 1; i += 1) {
      for (let k = i + 1; k < path.length; k += 1) {
        if (twoOptDelta(path, i, k) < -0.001) {
          reverseSegment(path, i, k)
          improved = true
        }
      }
    }
  }
  return path
}

export function optimizeRoute(farms: Farm[]): Farm[] {
  if (farms.length <= 2) return [...farms]
  let best = optimizeTwoOpt(optimizeNearestNeighbor(farms))
  let bestDistance = routeDistanceKm(best)
  for (const start of farms) {
    const candidate = optimizeTwoOpt(
      optimizeNearestNeighbor([start, ...farms.filter((farm) => farm.id !== start.id)]),
    )
    const distance = routeDistanceKm(candidate)
    if (distance + 0.001 < bestDistance) {
      best = candidate
      bestDistance = distance
    }
  }
  return best
}

export function nearestFarm(
  farms: Farm[],
  origin: { lat: number; lng: number },
): Farm | null {
  let best: Farm | null = null
  let bestDistance = Number.POSITIVE_INFINITY
  for (const farm of farms) {
    const distance = haversineKm(origin, farm)
    if (distance < bestDistance) {
      best = farm
      bestDistance = distance
    }
  }
  return best
}

export const PR_CENTER: [number, number] = [18.2208, -66.45]
export const PR_BOUNDS: [[number, number], [number, number]] = [
  [17.92, -67.32],
  [18.53, -65.58],
]

export const SAN_JUAN = { lat: 18.4655, lng: -66.1057 }
const SAN_JUAN_KMH = 45

export function driveMinutesFromSanJuan(farm: { lat: number; lng: number }): number {
  const roadKm = haversineKm(SAN_JUAN, farm) * ROAD_FACTOR
  return Math.max(5, Math.round((roadKm / SAN_JUAN_KMH) * 60))
}

export function driveMinutesBetween(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  return Math.max(5, driveMinutesForMiles(roadMiles(a, b)))
}

export function isNearSanJuan(farm: { lat: number; lng: number }, maxMinutes = 45): boolean {
  return driveMinutesFromSanJuan(farm) <= maxMinutes
}
