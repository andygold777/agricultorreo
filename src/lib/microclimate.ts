import { haversineKm } from './geo'
import { fetchFarmWeather, weatherScore, type FarmWeather } from '../utils/weather'
import type { Farm } from '../types'

export interface ClimateZone {
  id: string
  name: string
  lat: number
  lng: number
  offset: [number, number]
}

export const CLIMATE_ZONES: ClimateZone[] = [
  { id: 'san-juan', name: 'San Juan', lat: 18.4655, lng: -66.1057, offset: [18, -46] },
  { id: 'jayuya', name: 'Jayuya', lat: 18.2186, lng: -66.5916, offset: [-18, -86] },
  { id: 'cabo-rojo', name: 'Cabo Rojo', lat: 18.0866, lng: -67.1457, offset: [-62, 10] },
  { id: 'rio-grande', name: 'Río Grande', lat: 18.3802, lng: -65.8313, offset: [72, -52] },
  { id: 'ponce', name: 'Ponce', lat: 18.0111, lng: -66.6141, offset: [6, 46] },
]

export interface ZoneWeather extends ClimateZone {
  weather: FarmWeather
}

export async function fetchZoneWeather(): Promise<ZoneWeather[]> {
  const results = await Promise.all(
    CLIMATE_ZONES.map(async (zone) => {
      const weather = await fetchFarmWeather(zone.lat, zone.lng)
      return weather ? { ...zone, weather } : null
    }),
  )
  return results.filter((item): item is ZoneWeather => Boolean(item))
}

export function nearestZoneWeather(farm: Farm, zones: ZoneWeather[]): ZoneWeather | null {
  if (zones.length === 0) return null
  return zones.reduce((best, zone) =>
    haversineKm(farm, zone) < haversineKm(farm, best) ? zone : best,
  )
}

export function farmWeatherScore(farm: Farm, zones: ZoneWeather[]): number {
  const zone = nearestZoneWeather(farm, zones)
  return zone ? weatherScore(zone.weather) : 99
}
