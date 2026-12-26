import type { CommunityPulse, FarmerUpdate, Lang, LiveSignal, LiveSignalsFile, TrustKind } from '../types'
import { latestPulse } from './pulses'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEK_MS = 7 * DAY_MS
const CACHE_KEY = 'agricultorreo-live-signals'

export interface TrustView {
  kind: TrustKind
  at: string | null
}

function apiBase(): string {
  return (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
}

function staticHost(): boolean {
  const base = import.meta.env.BASE_URL || '/'
  if (base !== '/') return true
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'github.io' || host.endsWith('.github.io')
}

export function liveSignalsUrl(): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}data/live-signals.json`
}

export function loadCachedLiveSignals(): LiveSignalsFile | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const payload = JSON.parse(raw) as LiveSignalsFile
    if (!payload || typeof payload.signalsByFarmId !== 'object' || payload.signalsByFarmId == null) return null
    return payload
  } catch {
    return null
  }
}

export function saveCachedLiveSignals(payload: LiveSignalsFile): void {
  localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
}

export async function fetchLiveSignalsFile(): Promise<LiveSignalsFile | null> {
  try {
    const response = await fetch(liveSignalsUrl(), { headers: { Accept: 'application/json' } })
    if (!response.ok) return loadCachedLiveSignals()
    const payload = (await response.json()) as LiveSignalsFile
    if (!payload || typeof payload.signalsByFarmId !== 'object' || payload.signalsByFarmId == null) {
      return loadCachedLiveSignals()
    }
    saveCachedLiveSignals(payload)
    return payload
  } catch {
    return loadCachedLiveSignals()
  }
}

export function relativeTime(iso: string, lang: Lang, now = Date.now()): string {
  const delta = Math.max(0, now - Date.parse(iso))
  const minutes = Math.max(1, Math.round(delta / 60000))
  if (minutes < 60) return lang === 'en' ? `${minutes} min ago` : `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return lang === 'en' ? `${hours} h ago` : `hace ${hours} h`
  const days = Math.round(hours / 24)
  return lang === 'en' ? `${days} d ago` : `hace ${days} d`
}

export function trustForPlace(
  placeId: string,
  signal: LiveSignal | undefined,
  pulses: CommunityPulse[],
  farmerUpdate: FarmerUpdate | null | undefined,
  now = Date.now(),
): TrustView {
  const pulse = latestPulse(pulses, placeId)
  const stamps = [pulse?.createdAt, farmerUpdate?.createdAt, signal?.lastVerifiedAt ?? undefined].filter(
    (value): value is string => Boolean(value),
  )
  const latest = stamps.sort((a, b) => b.localeCompare(a))[0] ?? null
  if (!latest) return { kind: 'confirm', at: null }
  const age = now - Date.parse(latest)
  const liveSource = Boolean(pulse) || Boolean(farmerUpdate) || signal?.status === 'live'
  if (age <= DAY_MS && liveSource) return { kind: 'live', at: latest }
  if (age <= WEEK_MS) return { kind: 'verified', at: latest }
  return { kind: 'confirm', at: latest }
}

export function trustLabel(view: TrustView, lang: Lang): string {
  if (view.kind === 'live' && view.at) {
    return lang === 'en'
      ? `Confirmed live ${relativeTime(view.at, lang)}`
      : `Confirmado en vivo ${relativeTime(view.at, lang)}`
  }
  if (view.kind === 'verified') {
    return lang === 'en' ? 'Verified this week' : 'Verificado esta semana'
  }
  return lang === 'en' ? 'Confirm before leaving' : 'Confirmar antes de salir'
}

export function canReachLiveApi(): boolean {
  return Boolean(apiBase()) || !staticHost()
}

export function liveApiUrl(path: string): string {
  const base = apiBase()
  return base ? `${base}${path}` : path
}
