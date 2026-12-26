import type { Farm } from '../types'

const MAPS_DIR = 'https://www.google.com/maps/dir/'

function mapsUrl(params: Record<string, string>): string {
  const search = new URLSearchParams({ api: '1', travelmode: 'driving', ...params })
  return `${MAPS_DIR}?${search.toString()}`
}

export function singleFarmDirectionsUrl(farm: Pick<Farm, 'googleMapsQuery'>): string {
  return mapsUrl({ destination: farm.googleMapsQuery })
}

export function wazeDirectionsUrl(farm: { lat: number; lng: number }): string {
  return `https://waze.com/ul?ll=${farm.lat},${farm.lng}&navigate=yes`
}

export function multiStopDirectionsUrl(
  farms: Farm[],
  startFromCurrentLocation: boolean,
): string {
  if (farms.length === 0) return ''
  if (farms.length === 1) {
    return singleFarmDirectionsUrl(farms[0])
  }

  if (startFromCurrentLocation) {
    const destination = farms[farms.length - 1].googleMapsQuery
    const waypoints = farms.slice(0, -1).map((farm) => farm.googleMapsQuery)
    return mapsUrl({
      destination,
      waypoints: waypoints.join('|'),
    })
  }

  const origin = farms[0].googleMapsQuery
  const destination = farms[farms.length - 1].googleMapsQuery
  const waypoints = farms.slice(1, -1).map((farm) => farm.googleMapsQuery)
  const params: Record<string, string> = { origin, destination }
  if (waypoints.length > 0) params.waypoints = waypoints.join('|')
  return mapsUrl(params)
}

export function itineraryDirectionsUrl(
  start: { lat: number; lng: number },
  farms: Farm[],
): string {
  if (farms.length === 0) return ''
  const origin = `${start.lat},${start.lng}`
  if (farms.length === 1) {
    return mapsUrl({ origin, destination: farms[0].googleMapsQuery })
  }
  const destination = farms[farms.length - 1].googleMapsQuery
  const waypoints = farms.slice(0, -1).map((farm) => farm.googleMapsQuery)
  return mapsUrl({
    origin,
    destination,
    waypoints: waypoints.join('|'),
  })
}

export function shareRouteUrl(farmIds: string[], href = window.location.href): string {
  const url = new URL(href)
  const params = new URLSearchParams(url.search)
  params.delete('ruta')
  params.delete('plan')
  const rest = params.toString()
  if (farmIds.length === 0) {
    url.search = rest
  } else {
    url.search = rest ? `${rest}&ruta=${farmIds.join(',')}` : `ruta=${farmIds.join(',')}`
  }
  return url.toString()
}

export function sharePlanUrl(slug: string, href = window.location.href): string {
  const url = new URL(href)
  const params = new URLSearchParams(url.search)
  params.delete('ruta')
  params.delete('plan')
  const rest = params.toString()
  url.search = rest ? `${rest}&plan=${encodeURIComponent(slug)}` : `plan=${encodeURIComponent(slug)}`
  return url.toString()
}

export function parseRouteParam(search: string): string[] {
  const raw = new URLSearchParams(search).get('ruta')
  if (!raw) return []
  return raw
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
}

export function parsePlanParam(search: string): string | null {
  const raw = new URLSearchParams(search).get('plan')
  return raw?.trim() || null
}
