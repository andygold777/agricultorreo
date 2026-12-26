import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from 'lucide-react'
import type { Lang } from '../types'

export interface FarmWeather {
  temperatureF: number
  humidity: number
  windMph: number
  weatherCode: number
  fetchedAt: number
}

export interface HourlySlot {
  label: string
  temperatureF: number
  precipitationProbability: number
  weatherCode: number
}

export interface FarmForecast {
  slots: HourlySlot[]
  guidanceEs: string
  guidanceEn: string
}

interface CacheEntry {
  weather: FarmWeather
  expiresAt: number
}

const TTL_MS = 15 * 60 * 1000
const memory = new Map<string, CacheEntry>()

function cacheKey(lat: number, lng: number): string {
  return `agricultorreo-weather:${lat.toFixed(3)},${lng.toFixed(3)}`
}

function readSession(key: string): CacheEntry | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEntry
    if (!parsed?.weather || parsed.expiresAt < Date.now()) return null
    return parsed
  } catch {
    return null
  }
}

function writeSession(key: string, entry: CacheEntry) {
  try {
    sessionStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Ignore quota errors; memory cache still works.
  }
}

function remember(key: string, weather: FarmWeather): FarmWeather {
  const entry = { weather, expiresAt: Date.now() + TTL_MS }
  memory.set(key, entry)
  writeSession(key, entry)
  return weather
}

function wmoFromText(text: string): number {
  const value = text.toLowerCase()
  if (/thunder|tormenta/.test(value)) return 95
  if (/drizzle|llovizna/.test(value)) return 51
  if (/rain|shower|lluvia/.test(value)) return 61
  if (/fog|mist|niebla/.test(value)) return 45
  if (/overcast|cloudy|nublado/.test(value)) return 3
  if (/partly|mostly sunny|mostly clear|parcial/.test(value)) return 2
  return 0
}

function wmoFromWttr(code: number, text: string): number {
  if (code >= 386) return 95
  if (code >= 263) return 61
  if (code >= 143) return 45
  if (code >= 119) return 3
  if (code >= 116) return 2
  if (code === 113) return 0
  return wmoFromText(text)
}

async function fetchOpenMeteo(lat: number, lng: number): Promise<FarmWeather | null> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
    '&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FPuerto_Rico'

  const response = await fetch(url)
  if (!response.ok) return null
  const payload = (await response.json()) as {
    current?: {
      temperature_2m?: number
      relative_humidity_2m?: number
      weather_code?: number
      wind_speed_10m?: number
    }
  }
  const current = payload.current
  if (!current || typeof current.temperature_2m !== 'number') return null
  return {
    temperatureF: Math.round(current.temperature_2m),
    humidity: Math.round(current.relative_humidity_2m ?? 0),
    windMph: Math.round(current.wind_speed_10m ?? 0),
    weatherCode: Number(current.weather_code ?? 0),
    fetchedAt: Date.now(),
  }
}

async function fetchNwsWeather(lat: number, lng: number): Promise<FarmWeather | null> {
  const headers = { Accept: 'application/geo+json' }
  const points = await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lng.toFixed(4)}`, { headers })
  if (!points.ok) return null
  const pointData = (await points.json()) as { properties?: { observationStations?: string } }
  const stationsUrl = pointData.properties?.observationStations
  if (!stationsUrl) return null
  const stationsRes = await fetch(stationsUrl, { headers })
  if (!stationsRes.ok) return null
  const stations = (await stationsRes.json()) as {
    features?: Array<{ properties?: { stationIdentifier?: string } }>
  }
  const stationId = stations.features?.[0]?.properties?.stationIdentifier
  if (!stationId) return null
  const obsRes = await fetch(`https://api.weather.gov/stations/${stationId}/observations/latest`, { headers })
  if (!obsRes.ok) return null
  const obs = (await obsRes.json()) as {
    properties?: {
      temperature?: { value?: number | null }
      relativeHumidity?: { value?: number | null }
      windSpeed?: { value?: number | null; unitCode?: string }
      textDescription?: string
    }
  }
  const props = obs.properties
  const tempC = props?.temperature?.value
  if (typeof tempC !== 'number') return null
  const wind = props?.windSpeed?.value
  const windMph =
    typeof wind === 'number'
      ? props?.windSpeed?.unitCode?.includes('km_h')
        ? wind * 0.621371
        : wind
      : 0
  return {
    temperatureF: Math.round((tempC * 9) / 5 + 32),
    humidity: Math.round(props?.relativeHumidity?.value ?? 0),
    windMph: Math.round(windMph),
    weatherCode: wmoFromText(props?.textDescription ?? ''),
    fetchedAt: Date.now(),
  }
}

async function fetchWttrWeather(lat: number, lng: number): Promise<FarmWeather | null> {
  const response = await fetch(`https://wttr.in/${lat},${lng}?format=j1`)
  if (!response.ok) return null
  const payload = (await response.json()) as {
    current_condition?: Array<{
      temp_F?: string
      humidity?: string
      windspeedMiles?: string
      weatherCode?: string
      weatherDesc?: Array<{ value?: string }>
    }>
  }
  const current = payload.current_condition?.[0]
  const temp = Number(current?.temp_F)
  if (!current || !Number.isFinite(temp)) return null
  return {
    temperatureF: Math.round(temp),
    humidity: Math.round(Number(current.humidity ?? 0)),
    windMph: Math.round(Number(current.windspeedMiles ?? 0)),
    weatherCode: wmoFromWttr(Number(current.weatherCode ?? 0), current.weatherDesc?.[0]?.value ?? ''),
    fetchedAt: Date.now(),
  }
}

export async function fetchFarmWeather(lat: number, lng: number): Promise<FarmWeather | null> {
  const key = cacheKey(lat, lng)
  const cached = memory.get(key) ?? readSession(key)
  if (cached && cached.expiresAt > Date.now()) {
    memory.set(key, cached)
    return cached.weather
  }

  try {
    const openMeteo = await fetchOpenMeteo(lat, lng)
    if (openMeteo) return remember(key, openMeteo)
  } catch {
    // Fall through to live backups when Open-Meteo is unreachable.
  }

  try {
    const nws = await fetchNwsWeather(lat, lng)
    if (nws) return remember(key, nws)
  } catch {
    // Keep going; wttr is the last live fallback.
  }

  try {
    const wttr = await fetchWttrWeather(lat, lng)
    if (wttr) return remember(key, wttr)
  } catch {
    return null
  }

  return null
}

export function weatherIcon(code: number): LucideIcon {
  if (code === 0) return Sun
  if (code <= 3) return CloudSun
  if (code <= 48) return CloudFog
  if (code <= 57) return CloudDrizzle
  if (code <= 67 || (code >= 80 && code <= 82)) return CloudRain
  if (code >= 95) return CloudLightning
  return Cloud
}

export function weatherCondition(code: number, lang: Lang): string {
  if (lang === 'en') {
    if (code === 0) return 'Clear'
    if (code <= 3) return 'Partly cloudy'
    if (code <= 48) return 'Fog'
    if (code <= 57) return 'Drizzle'
    if (code <= 67 || (code >= 80 && code <= 82)) return 'Rain'
    if (code >= 95) return 'Thunderstorm'
    return 'Cloudy'
  }
  if (code === 0) return 'Despejado'
  if (code <= 3) return 'Parcialmente nublado'
  if (code <= 48) return 'Niebla'
  if (code <= 57) return 'Llovizna'
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Lluvia'
  if (code >= 95) return 'Tormenta'
  return 'Nublado'
}

export function weatherGuidance(weather: FarmWeather, lang: Lang, mountain = false): string {
  const raining = weather.weatherCode >= 51 && weather.weatherCode !== 45 && weather.weatherCode !== 48
  if (raining) {
    return lang === 'en' ? 'Light rain — bring boots' : 'Lluvia leve — lleva botas'
  }
  if (mountain && weather.temperatureF <= 78) {
    return lang === 'en' ? 'Cool mountain breeze — ideal for coffee' : "Ideal pa' café"
  }
  if (weather.weatherCode <= 1 && weather.temperatureF >= 82) {
    return lang === 'en' ? 'Sunny — bring water and sunscreen' : 'Soleado — lleva agua y bloqueador'
  }
  if (weather.windMph >= 16) {
    return lang === 'en' ? 'Breezy — a light layer helps' : 'Hay brisa — lleva una capita'
  }
  return lang === 'en' ? 'Good day for a farm visit' : 'Buen día para chinchorrear'
}

const hourlyMemory = new Map<string, { forecast: FarmForecast; expiresAt: number }>()

function hourlyCacheKey(lat: number, lng: number): string {
  return `agricultorreo-hourly:${lat.toFixed(3)},${lng.toFixed(3)}`
}

function puertoRicoHourLabel(iso: string, lang: 'es' | 'en', now = false): string {
  if (now) return lang === 'en' ? 'Now' : 'Ahora'
  const date = new Date(iso)
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-PR', {
    timeZone: 'America/Puerto_Rico',
    hour: 'numeric',
  }).format(date)
}

function hourlyGuidance(slots: HourlySlot[]): { guidanceEs: string; guidanceEn: string } {
  if (slots.length === 0) {
    return { guidanceEs: 'Buen día para chinchorrear', guidanceEn: 'Good day for a farm visit' }
  }
  const rainingNow = slots[0].weatherCode >= 51 || slots[0].precipitationProbability >= 50
  const laterRain = slots.slice(1).some((slot) => slot.weatherCode >= 51 || slot.precipitationProbability >= 50)
  const laterDry = slots.slice(1).every((slot) => slot.weatherCode < 51 && slot.precipitationProbability < 40)
  if (rainingNow && laterDry) {
    return { guidanceEs: 'Escampa esta tarde', guidanceEn: 'Clearing later today' }
  }
  if (!rainingNow && laterRain) {
    return { guidanceEs: 'Puede llover más tarde', guidanceEn: 'Rain possible later' }
  }
  if (!rainingNow && laterDry) {
    return { guidanceEs: 'Despejado toda la tarde', guidanceEn: 'Clear through the afternoon' }
  }
  return { guidanceEs: 'Lleva una capita por si acaso', guidanceEn: 'Bring a light layer just in case' }
}

function pickHourlySlots(
  times: string[],
  temps: number[],
  precip: number[],
  codes: number[],
): HourlySlot[] {
  const now = Date.now()
  const indexed = times
    .map((time, index) => ({ time, index, stamp: new Date(time).getTime() }))
    .filter((item) => Number.isFinite(item.stamp))
  const current = indexed.find((item) => item.stamp >= now - 30 * 60 * 1000) ?? indexed[0]
  if (!current) return []
  const picks = [0, 3, 6]
    .map((offset) => indexed.find((item) => item.stamp >= current.stamp + offset * 60 * 60 * 1000) ?? indexed[indexed.length - 1])
    .filter((item, index, list) => item && list.findIndex((other) => other?.index === item.index) === index)
  return picks.map((item, index) => ({
    label: puertoRicoHourLabel(item!.time, 'es', index === 0),
    temperatureF: Math.round(temps[item!.index] ?? 0),
    precipitationProbability: Math.round(precip[item!.index] ?? 0),
    weatherCode: Number(codes[item!.index] ?? 0),
  }))
}

async function fetchOpenMeteoHourly(lat: number, lng: number): Promise<FarmForecast | null> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    '&hourly=temperature_2m,precipitation_probability,weather_code' +
    '&temperature_unit=fahrenheit&timezone=America%2FPuerto_Rico&forecast_days=1'
  const response = await fetch(url)
  if (!response.ok) return null
  const payload = (await response.json()) as {
    hourly?: {
      time?: string[]
      temperature_2m?: number[]
      precipitation_probability?: number[]
      weather_code?: number[]
    }
  }
  const hourly = payload.hourly
  if (!hourly?.time || !hourly.temperature_2m) return null
  const slots = pickHourlySlots(
    hourly.time,
    hourly.temperature_2m,
    hourly.precipitation_probability ?? [],
    hourly.weather_code ?? [],
  )
  if (slots.length === 0) return null
  return { slots, ...hourlyGuidance(slots) }
}

async function fetchNwsHourly(lat: number, lng: number): Promise<FarmForecast | null> {
  const headers = { Accept: 'application/geo+json' }
  const points = await fetch(`https://api.weather.gov/points/${lat.toFixed(4)},${lng.toFixed(4)}`, { headers })
  if (!points.ok) return null
  const pointData = (await points.json()) as { properties?: { forecastHourly?: string } }
  const hourlyUrl = pointData.properties?.forecastHourly
  if (!hourlyUrl) return null
  const hourlyRes = await fetch(hourlyUrl, { headers })
  if (!hourlyRes.ok) return null
  const hourly = (await hourlyRes.json()) as {
    properties?: {
      periods?: Array<{
        startTime?: string
        temperature?: number
        shortForecast?: string
        probabilityOfPrecipitation?: { value?: number | null }
      }>
    }
  }
  const periods = hourly.properties?.periods ?? []
  if (periods.length === 0) return null
  const slots = periods.slice(0, 7).filter((_, index) => index === 0 || index === 3 || index === 6).map((period, index) => ({
    label: puertoRicoHourLabel(period.startTime ?? new Date().toISOString(), 'es', index === 0),
    temperatureF: Math.round(period.temperature ?? 0),
    precipitationProbability: Math.round(period.probabilityOfPrecipitation?.value ?? 0),
    weatherCode: wmoFromText(period.shortForecast ?? ''),
  }))
  if (slots.length === 0) return null
  return { slots, ...hourlyGuidance(slots) }
}

export async function fetchFarmForecast(lat: number, lng: number): Promise<FarmForecast | null> {
  const key = hourlyCacheKey(lat, lng)
  const cached = hourlyMemory.get(key)
  if (cached && cached.expiresAt > Date.now()) return cached.forecast
  try {
    const raw = sessionStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw) as { forecast: FarmForecast; expiresAt: number }
      if (parsed?.forecast && parsed.expiresAt > Date.now()) {
        hourlyMemory.set(key, parsed)
        return parsed.forecast
      }
    }
  } catch {
    // Ignore cache parse errors.
  }

  let forecast: FarmForecast | null = null
  try {
    forecast = await fetchOpenMeteoHourly(lat, lng)
  } catch {
    forecast = null
  }
  if (!forecast) {
    try {
      forecast = await fetchNwsHourly(lat, lng)
    } catch {
      forecast = null
    }
  }
  if (!forecast) return null
  const entry = { forecast, expiresAt: Date.now() + TTL_MS }
  hourlyMemory.set(key, entry)
  try {
    sessionStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // Ignore quota errors.
  }
  return forecast
}

export function formatHourlySlot(slot: HourlySlot, lang: Lang, index: number): string {
  const label = index === 0 ? (lang === 'en' ? 'Now' : 'Ahora') : slot.label.replace('Ahora', lang === 'en' ? 'Now' : 'Ahora')
  return `${label} ${slot.temperatureF}°F`
}

export function forecastGuidance(forecast: FarmForecast, lang: Lang): string {
  return lang === 'en' ? forecast.guidanceEn : forecast.guidanceEs
}

export function useFarmForecast(lat?: number, lng?: number): FarmForecast | null {
  const [forecast, setForecast] = useState<FarmForecast | null>(null)
  useEffect(() => {
    if (lat == null || lng == null) {
      setForecast(null)
      return
    }
    let cancelled = false
    void fetchFarmForecast(lat, lng).then((value) => {
      if (!cancelled) setForecast(value)
    })
    return () => {
      cancelled = true
    }
  }, [lat, lng])
  return forecast
}

export function weatherScore(weather: FarmWeather): number {
  const raining = weather.weatherCode >= 51 && weather.weatherCode !== 45 && weather.weatherCode !== 48
  return (raining ? 40 : 0) + weather.weatherCode + Math.max(0, weather.temperatureF - 88)
}

export function useFarmWeather(lat?: number, lng?: number): FarmWeather | null {
  const [weather, setWeather] = useState<FarmWeather | null>(null)

  useEffect(() => {
    if (lat == null || lng == null) {
      setWeather(null)
      return
    }
    let cancelled = false
    void fetchFarmWeather(lat, lng).then((value) => {
      if (!cancelled) setWeather(value)
    })
    return () => {
      cancelled = true
    }
  }, [lat, lng])

  return weather
}
