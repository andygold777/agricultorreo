import type { Farm, UserOrigin } from '../types'
import { farmMatchesHarvest } from './products'
import {
  driveMinutesBetween,
  nearestFarm,
  optimizeRoute,
  roadMiles,
  SAN_JUAN,
} from './geo'

export type DayStartId = 'gps' | 'san-juan' | 'ponce' | 'mayaguez' | 'fajardo' | 'arecibo'
export type DayDepartTime = '08:30' | '09:00' | '10:00' | '11:00'
export type DayVibe = 'familia' | 'foodies' | 'cafe' | 'compra' | 'todo'
export type DayDuration = 'half' | 'full'
export type DayStopRole = 'cafe' | 'animals' | 'lunch' | 'shop' | 'harvest' | 'visit'

export interface DayStartPoint {
  id: DayStartId
  lat: number
  lng: number
  label: string
}

export interface DayPlanStop {
  farm: Farm
  role: DayStopRole
  arriveMinutes: number
  dwellMinutes: number
  driveMinutes: number
  driveMiles: number
}

export interface DayPlan {
  start: DayStartPoint
  departMinutes: number
  stops: DayPlanStop[]
  totalMiles: number
  totalDriveMinutes: number
  endMinutes: number
}

export const DAY_STARTS: Record<Exclude<DayStartId, 'gps'>, DayStartPoint> = {
  'san-juan': { id: 'san-juan', lat: SAN_JUAN.lat, lng: SAN_JUAN.lng, label: 'San Juan' },
  ponce: { id: 'ponce', lat: 18.0111, lng: -66.6141, label: 'Ponce' },
  mayaguez: { id: 'mayaguez', lat: 18.2013, lng: -67.1397, label: 'Mayagüez' },
  fajardo: { id: 'fajardo', lat: 18.3258, lng: -65.6524, label: 'Fajardo' },
  arecibo: { id: 'arecibo', lat: 18.4724, lng: -66.7157, label: 'Arecibo' },
}

export const DAY_TIMES: DayDepartTime[] = ['08:30', '09:00', '10:00', '11:00']
export const DAY_VIBES: DayVibe[] = ['familia', 'foodies', 'cafe', 'compra', 'todo']

export function parseClock(value: DayDepartTime): number {
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % (24 * 60)) + 24 * 60) % (24 * 60)
  const hours24 = Math.floor(normalized / 60)
  const minutes = normalized % 60
  const suffix = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${String(minutes).padStart(2, '0')} ${suffix}`
}

export function resolveDayStart(startId: DayStartId, origin: UserOrigin | null): DayStartPoint {
  if (startId === 'gps' && origin) {
    return { id: 'gps', lat: origin.lat, lng: origin.lng, label: origin.label }
  }
  if (startId !== 'gps') return DAY_STARTS[startId]
  return DAY_STARTS['san-juan']
}

function isCoffeeFarm(farm: Farm): boolean {
  return farmMatchesHarvest(farm, 'cafe-altura') || farmMatchesHarvest(farm, 'cacao-boricua')
}

function isLunchFarm(farm: Farm): boolean {
  return (
    farm.activities.includes('farm-lunch') ||
    farm.specialties.some((item) => /farm-to-table|brunch|almuerzo/i.test(item))
  )
}

export function farmMatchesDayVibe(farm: Farm, vibe: DayVibe): boolean {
  if (vibe === 'todo') return true
  if (vibe === 'familia') {
    return farm.activities.includes('pet-animals') || farm.farmSize === 'pequena'
  }
  if (vibe === 'foodies') {
    return isLunchFarm(farm) || isCoffeeFarm(farm)
  }
  if (vibe === 'cafe') {
    return isCoffeeFarm(farm) || farm.region === 'Centro'
  }
  return farm.category === 'comprar' || farm.category === 'ambos' || farm.activities.includes('farm-stand')
}

function farmRole(farm: Farm, vibe: DayVibe): DayStopRole {
  if (vibe === 'compra' && (farm.category === 'comprar' || farm.category === 'ambos' || farm.activities.includes('farm-stand'))) {
    return 'shop'
  }
  if (vibe === 'familia' && farm.activities.includes('pet-animals')) return 'animals'
  if (isCoffeeFarm(farm) || vibe === 'cafe') return 'cafe'
  if (farm.activities.includes('pet-animals')) return 'animals'
  if (farm.activities.includes('harvest-upick')) return 'harvest'
  if (farm.activities.includes('walking-tour') || farm.activities.includes('tractor-wagon')) return 'visit'
  if (isLunchFarm(farm)) return 'visit'
  if (farm.category === 'comprar' || farm.activities.includes('farm-stand')) return 'shop'
  return 'visit'
}

function dwellFor(role: DayStopRole): number {
  if (role === 'lunch') return 75
  if (role === 'shop') return 55
  return 65
}

function experienceScore(farm: Farm, vibe: DayVibe): number {
  let score = 0
  if (isCoffeeFarm(farm)) score += 4
  if (isLunchFarm(farm)) score += 4
  if (farm.activities.includes('pet-animals')) score += 3
  if (farm.activities.includes('walking-tour')) score += 2
  if (farm.activities.includes('harvest-upick')) score += 2
  if (farm.category === 'entretenimiento' || farm.category === 'ambos') score += 1
  if (vibe === 'compra' && (farm.category === 'comprar' || farm.activities.includes('farm-stand'))) score += 3
  if (vibe === 'familia' && farm.activities.includes('pet-animals')) score += 8
  if (vibe === 'familia' && farm.farmSize === 'pequena') score += 2
  if (vibe === 'cafe' && farm.region === 'Centro') score += 2
  return score
}

function orderFromStart(farms: Farm[], start: { lat: number; lng: number }): Farm[] {
  const first = nearestFarm(farms, start)
  if (!first) return []
  return optimizeRoute([first, ...farms.filter((farm) => farm.id !== first.id)])
}

function candidatePool(farms: Farm[], start: DayStartPoint, vibe: DayVibe): Farm[] {
  const matching = farms.filter((farm) => farmMatchesDayVibe(farm, vibe))
  const preferred =
    vibe === 'familia'
      ? matching.filter((farm) => farm.activities.includes('pet-animals'))
      : matching
  const source = preferred.length >= 3 ? preferred : matching.length >= 3 ? matching : farms
  for (const radius of [28, 42, 60, 90]) {
    const nearby = source.filter((farm) => roadMiles(start, farm) <= radius)
    if (nearby.length >= 4) return nearby
  }
  return source
}

function pickCluster(
  pool: Farm[],
  start: DayStartPoint,
  vibe: DayVibe,
  maxStops: number,
): Farm[] {
  const ranked = [...pool].sort((a, b) => {
    const scoreDelta = experienceScore(b, vibe) - experienceScore(a, vibe)
    if (scoreDelta !== 0) return scoreDelta
    return roadMiles(start, a) - roadMiles(start, b)
  })
  const seed =
    ranked.find((farm) => roadMiles(start, farm) <= 36 && experienceScore(farm, vibe) >= 3) ??
    nearestFarm(pool, start) ??
    ranked[0]
  if (!seed) return []

  const selected = [seed]
  const remaining = pool.filter((farm) => farm.id !== seed.id)
  const usedRoles = new Set<DayStopRole>([farmRole(seed, vibe)])

  while (selected.length < maxStops && remaining.length > 0) {
    let bestIndex = 0
    let bestScore = Number.POSITIVE_INFINITY
    remaining.forEach((farm, index) => {
      const nearest = Math.min(...selected.map((stop) => roadMiles(stop, farm)))
      const role = farmRole(farm, vibe)
      const diversity = usedRoles.has(role) ? 8 : 0
      const experience = Math.max(0, 6 - experienceScore(farm, vibe))
      const shopPenalty = vibe !== 'compra' && role === 'shop' ? 14 : 0
      const score = nearest + diversity + experience + shopPenalty
      if (score < bestScore) {
        bestScore = score
        bestIndex = index
      }
    })
    const next = remaining.splice(bestIndex, 1)[0]
    selected.push(next)
    usedRoles.add(farmRole(next, vibe))
  }
  return selected
}

function scheduleStops(
  farms: Farm[],
  start: DayStartPoint,
  departMinutes: number,
  vibe: DayVibe,
): { stops: DayPlanStop[]; totalMiles: number; totalDriveMinutes: number; endMinutes: number } {
  const stops: DayPlanStop[] = []
  let clock = departMinutes
  let previous: { lat: number; lng: number } = start
  let totalMiles = 0
  let totalDriveMinutes = 0

  for (const farm of farms) {
    const driveMiles = roadMiles(previous, farm)
    const driveMinutes = driveMinutesBetween(previous, farm)
    let role = farmRole(farm, vibe)
    const arriveMinutes = clock + driveMinutes
    if (isLunchFarm(farm) && arriveMinutes >= 11 * 60 && arriveMinutes <= 14 * 60) {
      role = 'lunch'
    }
    const dwellMinutes = dwellFor(role)
    stops.push({ farm, role, arriveMinutes, dwellMinutes, driveMinutes, driveMiles })
    clock = arriveMinutes + dwellMinutes
    previous = farm
    totalMiles += driveMiles
    totalDriveMinutes += driveMinutes
  }

  return { stops, totalMiles, totalDriveMinutes, endMinutes: clock }
}

export function buildDayPlan(options: {
  farms: Farm[]
  startId: DayStartId
  origin: UserOrigin | null
  departTime: DayDepartTime
  vibe: DayVibe
  duration: DayDuration
}): DayPlan | null {
  const start = resolveDayStart(options.startId, options.origin)
  const pool = candidatePool(options.farms, start, options.vibe)
  if (pool.length === 0) return null

  const maxStops = options.duration === 'half' ? 3 : 5
  const minStops = options.duration === 'half' ? 2 : 4
  const budget = options.duration === 'half' ? 250 : 430
  const departMinutes = parseClock(options.departTime)

  let chosen = orderFromStart(pickCluster(pool, start, options.vibe, maxStops), start)
  let scheduled = scheduleStops(chosen, start, departMinutes, options.vibe)

  while (chosen.length > minStops && scheduled.endMinutes - departMinutes > budget + 20) {
    let best = chosen
    let bestScheduled = scheduled
    let bestDelta = Number.POSITIVE_INFINITY
    for (let index = 0; index < chosen.length; index += 1) {
      const candidate = orderFromStart(
        chosen.filter((_, itemIndex) => itemIndex !== index),
        start,
      )
      const next = scheduleStops(candidate, start, departMinutes, options.vibe)
      const delta = Math.abs(next.endMinutes - departMinutes - budget)
      if (delta < bestDelta) {
        best = candidate
        bestScheduled = next
        bestDelta = delta
      }
    }
    chosen = best
    scheduled = bestScheduled
  }

  const unused = pool.filter((farm) => !chosen.some((stop) => stop.id === farm.id))
  while (chosen.length < maxStops && scheduled.endMinutes - departMinutes < budget && unused.length > 0) {
    let bestFarm: Farm | null = null
    let bestScheduled = scheduled
    let bestScore = Number.POSITIVE_INFINITY
    for (const farm of unused) {
      const candidate = orderFromStart([...chosen, farm], start)
      const next = scheduleStops(candidate, start, departMinutes, options.vibe)
      const duration = next.endMinutes - departMinutes
      if (duration > budget + 15) continue
      const score =
        Math.abs(duration - budget) +
        (farmRole(farm, options.vibe) === 'shop' && options.vibe !== 'compra' ? 20 : 0)
      if (score < bestScore) {
        bestScore = score
        bestFarm = farm
        bestScheduled = next
      }
    }
    if (!bestFarm) break
    chosen = orderFromStart([...chosen, bestFarm], start)
    scheduled = bestScheduled
    const unusedIndex = unused.findIndex((farm) => farm.id === bestFarm.id)
    if (unusedIndex >= 0) unused.splice(unusedIndex, 1)
  }

  if (scheduled.stops.length === 0) return null
  return {
    start,
    departMinutes,
    stops: scheduled.stops,
    totalMiles: scheduled.totalMiles,
    totalDriveMinutes: scheduled.totalDriveMinutes,
    endMinutes: scheduled.endMinutes,
  }
}
