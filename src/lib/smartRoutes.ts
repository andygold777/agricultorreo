import type { Farm, UserOrigin } from '../types'
import { farmMatchesExperience } from './activities'
import { farmMatchesHarvest } from './products'
import {
  SAN_JUAN,
  driveMinutesForMiles,
  nearestFarm,
  optimizeRoute,
  roadMiles,
  routeDistanceMiles,
} from './geo'

export type RouteVibe = 'todo' | 'cafe-cacao' | 'familia' | 'compra'
export type RouteStopCount = 3 | 4 | 5

export interface NextStopSuggestion {
  farm: Farm
  extraMiles: number
  extraMinutes: number
  insertIndex: number
}

export function farmMatchesVibe(farm: Farm, vibe: RouteVibe): boolean {
  if (vibe === 'todo') return true
  if (vibe === 'cafe-cacao') {
    return farmMatchesHarvest(farm, 'cafe-altura') || farmMatchesHarvest(farm, 'cacao-boricua')
  }
  if (vibe === 'familia') {
    return farm.activities.includes('pet-animals') || farmMatchesExperience(farm, 'pet-animals')
  }
  return (
    farm.category === 'comprar' ||
    farm.category === 'ambos' ||
    farm.activities.includes('farm-stand')
  )
}

function insertionCost(route: Farm[], farm: Farm, index: number): number {
  if (route.length === 0) return 0
  if (index <= 0) return roadMiles(farm, route[0])
  if (index >= route.length) return roadMiles(route[route.length - 1], farm)
  return (
    roadMiles(route[index - 1], farm) +
    roadMiles(farm, route[index]) -
    roadMiles(route[index - 1], route[index])
  )
}

export function bestInsertion(route: Farm[], farm: Farm): { extraMiles: number; insertIndex: number } {
  if (route.length === 0) return { extraMiles: 0, insertIndex: 0 }
  let bestIndex = route.length
  let bestExtra = insertionCost(route, farm, route.length)
  for (let index = 0; index <= route.length; index += 1) {
    const extra = insertionCost(route, farm, index)
    if (extra < bestExtra) {
      bestExtra = extra
      bestIndex = index
    }
  }
  return { extraMiles: Math.max(0, bestExtra), insertIndex: bestIndex }
}

export function suggestNextStops(
  route: Farm[],
  candidates: Farm[],
  limit = 3,
): NextStopSuggestion[] {
  if (route.length === 0) return []
  const used = new Set(route.map((farm) => farm.id))
  return candidates
    .filter((farm) => !used.has(farm.id))
    .map((farm) => {
      const insertion = bestInsertion(route, farm)
      return {
        farm,
        extraMiles: insertion.extraMiles,
        extraMinutes: driveMinutesForMiles(insertion.extraMiles),
        insertIndex: insertion.insertIndex,
      }
    })
    .sort((a, b) => a.extraMiles - b.extraMiles || a.farm.name.localeCompare(b.farm.name))
    .slice(0, limit)
}

function densestSeed(farms: Farm[]): Farm {
  let best = farms[0]
  let bestCount = -1
  for (const farm of farms) {
    const count = farms.filter((other) => roadMiles(farm, other) <= 28).length
    if (count > bestCount) {
      best = farm
      bestCount = count
    }
  }
  return best
}

function growCluster(seed: Farm, pool: Farm[], stopCount: number): Farm[] {
  const selected = [seed]
  const remaining = pool.filter((farm) => farm.id !== seed.id)
  while (selected.length < stopCount && remaining.length > 0) {
    let bestIndex = 0
    let bestScore = Number.POSITIVE_INFINITY
    remaining.forEach((farm, index) => {
      const nearest = Math.min(...selected.map((stop) => roadMiles(stop, farm)))
      const score = nearest
      if (score < bestScore) {
        bestScore = score
        bestIndex = index
      }
    })
    selected.push(remaining.splice(bestIndex, 1)[0])
  }
  return selected
}

function orderFromStart(farms: Farm[], start: { lat: number; lng: number }): Farm[] {
  const first = nearestFarm(farms, start)
  if (!first) return []
  const rest = farms.filter((farm) => farm.id !== first.id)
  return optimizeRoute([first, ...rest])
}

export type SmartRouteStart = 'gps' | 'san-juan' | 'cluster'

export function buildSmartRoute(
  farms: Farm[],
  vibe: RouteVibe,
  stopCount: RouteStopCount,
  origin: UserOrigin | null,
): { farms: Farm[]; start: SmartRouteStart } {
  const matching = farms.filter((farm) => farmMatchesVibe(farm, vibe))
  if (matching.length === 0) return { farms: [], start: origin ? 'gps' : 'san-juan' }
  const count = Math.min(stopCount, matching.length)

  if (origin) {
    const seed = nearestFarm(matching, origin)
    if (!seed) return { farms: [], start: 'gps' }
    return { farms: orderFromStart(growCluster(seed, matching, count), origin), start: 'gps' }
  }

  const nearSanJuan = matching.filter((farm) => roadMiles(SAN_JUAN, farm) <= 55)
  if (nearSanJuan.length >= count) {
    const seed = nearestFarm(nearSanJuan, SAN_JUAN)
    if (!seed) return { farms: [], start: 'san-juan' }
    return {
      farms: orderFromStart(growCluster(seed, nearSanJuan, count), SAN_JUAN),
      start: 'san-juan',
    }
  }

  const seed = densestSeed(matching)
  return { farms: orderFromStart(growCluster(seed, matching, count), seed), start: 'cluster' }
}

export function routeSummary(farms: Farm[]): { miles: number; minutes: number } {
  const miles = routeDistanceMiles(farms)
  return { miles, minutes: farms.length < 2 ? 0 : driveMinutesForMiles(miles) }
}
