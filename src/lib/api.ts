import type {
  CommunityCheckIn,
  CommunityEvent,
  CommunityPulse,
  CommunityStats,
  Farm,
  FarmerUpdate,
  HarvestUpdate,
  LiveSignal,
  PracticalTagId,
  PulseTag,
} from '../types'
import { canReachLiveApi, liveApiUrl } from './liveSignals'
import { normalizePulse } from './pulses'
import { normalizeFarmerUpdate } from './farmerUpdates'
import { normalizeCheckIn } from './communityCheckins'
import { normalizeFarm } from './farms'

const TIMEOUT_MS = 2800

export function isStaticHost(): boolean {
  const base = import.meta.env.BASE_URL || '/'
  if (base !== '/') return true
  if (typeof window === 'undefined') return false
  const host = window.location.hostname
  return host === 'github.io' || host.endsWith('.github.io')
}

async function waitForStaticWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1800)),
    ])
  } catch {
    // Continue with a normal fetch if the worker never becomes ready.
  }
}

async function request<T>(path: string, init?: RequestInit, timeoutMs = TIMEOUT_MS): Promise<T | null> {
  if (!canReachLiveApi()) return null
  await waitForStaticWorker()
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(liveApiUrl(path), {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    })
    if (!response.ok) return null
    const payload = (await response.json()) as T & { ok?: boolean; offline?: boolean }
    if (payload && typeof payload === 'object' && payload.offline) return null
    return payload as T
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

export async function pingApi(): Promise<boolean> {
  if (!canReachLiveApi()) return false
  const payload = await request<{ ok?: boolean; offline?: boolean }>('/api/health')
  return Boolean(payload?.ok) && !payload?.offline
}

export async function fetchCommunityFarms(): Promise<Farm[] | null> {
  const payload = await request<{ farms?: Farm[] }>('/api/farms')
  if (!payload || !Array.isArray(payload.farms)) return null
  return payload.farms
    .filter(
      (farm) =>
        farm &&
        typeof farm.id === 'string' &&
        typeof farm.name === 'string' &&
        typeof farm.lat === 'number' &&
        typeof farm.lng === 'number',
    )
    .map((farm) => normalizeFarm(farm))
}

export async function postCommunityFarm(farm: Farm): Promise<Farm | null> {
  const payload = await request<{ farm?: Farm }>('/api/farms', {
    method: 'POST',
    body: JSON.stringify(farm),
  })
  return payload?.farm ? normalizeFarm(payload.farm) : null
}

export async function fetchHarvestUpdates(): Promise<HarvestUpdate[] | null> {
  const payload = await request<{ updates?: HarvestUpdate[] }>('/api/harvest-updates')
  if (!payload || !Array.isArray(payload.updates)) return null
  return payload.updates.filter(
    (item) => item && typeof item.id === 'string' && typeof item.message === 'string',
  )
}

export async function postHarvestUpdate(
  update: Omit<HarvestUpdate, 'id' | 'createdAt' | 'example'>,
): Promise<HarvestUpdate | null> {
  const payload = await request<{ update?: HarvestUpdate }>('/api/harvest-updates', {
    method: 'POST',
    body: JSON.stringify(update),
  })
  return payload?.update ?? null
}

export interface FarmCheckinFeed {
  farmId: string
  visits: number
  tagCounts: Record<PracticalTagId, number>
  checkins: CommunityCheckIn[]
  checkin?: CommunityCheckIn
}

function readCheckinFeed(payload: FarmCheckinFeed | null): FarmCheckinFeed | null {
  if (!payload || typeof payload.visits !== 'number' || !Array.isArray(payload.checkins)) return null
  return {
    farmId: payload.farmId,
    visits: payload.visits,
    tagCounts: payload.tagCounts,
    checkins: payload.checkins.map(normalizeCheckIn).filter((item): item is CommunityCheckIn => Boolean(item)),
    checkin: payload.checkin ? normalizeCheckIn(payload.checkin) ?? undefined : undefined,
  }
}

export async function fetchFarmCheckins(farmId: string): Promise<FarmCheckinFeed | null> {
  const payload = await request<FarmCheckinFeed>(`/api/farms/${encodeURIComponent(farmId)}/checkins`)
  return readCheckinFeed(payload)
}

export async function postFarmCheckin(
  farmId: string,
  body: {
    visitorName?: string
    photoDataUrl?: string
    boughtToday?: string
    roadTip?: string
    tags?: PracticalTagId[]
    verified?: boolean
    lat?: number
    lng?: number
    temperatureF?: number
  } = {},
): Promise<FarmCheckinFeed | null> {
  const payload = await request<FarmCheckinFeed>(
    `/api/farms/${encodeURIComponent(farmId)}/checkin`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
    12000,
  )
  return readCheckinFeed(payload)
}

export async function fetchPulseFarmIds(): Promise<string[] | null> {
  const payload = await request<{ farmIds?: string[] }>('/api/checkins/pulse')
  if (!payload || !Array.isArray(payload.farmIds)) return null
  return payload.farmIds.filter((id) => typeof id === 'string')
}

export async function fetchFarmerUpdates(): Promise<FarmerUpdate[] | null> {
  const payload = await request<{ updates?: FarmerUpdate[] }>('/api/farmer-updates')
  if (!payload || !Array.isArray(payload.updates)) return null
  return payload.updates.map(normalizeFarmerUpdate).filter((item): item is FarmerUpdate => Boolean(item))
}

export async function postFarmerUpdate(
  farmId: string,
  body: Omit<FarmerUpdate, 'id' | 'createdAt' | 'farmId'>,
): Promise<FarmerUpdate | null> {
  const direct = await postFarmerUpdateDirect({ farmId, ...body })
  if (direct) return direct
  const payload = await request<{ update?: FarmerUpdate }>(
    `/api/farms/${encodeURIComponent(farmId)}/farmer-update`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
    12000,
  )
  return payload?.update ? normalizeFarmerUpdate(payload.update) : null
}

export async function fetchCommunityStats(): Promise<CommunityStats | null> {
  const payload = await request<CommunityStats>('/api/stats')
  if (!payload || typeof payload.visits !== 'object' || payload.visits == null) return null
  return {
    visits: payload.visits,
    totalCheckins: Number(payload.totalCheckins || 0),
    communityFarms: Number(payload.communityFarms || 0),
    harvestUpdates: Number(payload.harvestUpdates || 0),
    farms: Number(payload.farms || 0),
    towns: Number(payload.towns || 0),
    events: Number(payload.events || 0),
  }
}

export async function fetchCommunityEvents(): Promise<CommunityEvent[] | null> {
  const payload = await request<{ events?: CommunityEvent[] }>('/api/events')
  if (!payload || !Array.isArray(payload.events)) return null
  return payload.events.filter(
    (item) => item && typeof item.id === 'string' && typeof item.title === 'string',
  )
}

export async function postCommunityEvent(
  event: Omit<CommunityEvent, 'id' | 'createdAt' | 'example'>,
): Promise<CommunityEvent | null> {
  const payload = await request<{ event?: CommunityEvent }>('/api/events', {
    method: 'POST',
    body: JSON.stringify(event),
  })
  return payload?.event ?? null
}

export interface LiveStatusPayload {
  updatedAt: string
  signalsByFarmId: Record<string, LiveSignal>
  pulses: CommunityPulse[]
  farmerUpdates: FarmerUpdate[]
}

export async function fetchLiveStatus(): Promise<LiveStatusPayload | null> {
  const payload = await request<LiveStatusPayload>('/api/live-status')
  if (!payload || typeof payload.signalsByFarmId !== 'object' || payload.signalsByFarmId == null) return null
  return {
    updatedAt: payload.updatedAt || new Date().toISOString(),
    signalsByFarmId: payload.signalsByFarmId,
    pulses: Array.isArray(payload.pulses)
      ? payload.pulses.map(normalizePulse).filter((item): item is CommunityPulse => Boolean(item))
      : [],
    farmerUpdates: Array.isArray(payload.farmerUpdates)
      ? payload.farmerUpdates.map(normalizeFarmerUpdate).filter((item): item is FarmerUpdate => Boolean(item))
      : [],
  }
}

export async function postPulse(body: {
  placeId: string
  placeType: 'farm' | 'market' | 'pescaderia'
  tags: PulseTag[]
}): Promise<CommunityPulse | null> {
  const payload = await request<{ pulse?: CommunityPulse }>('/api/pulse', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return payload?.pulse ? normalizePulse(payload.pulse) : null
}

export async function postFarmerUpdateDirect(
  body: Omit<FarmerUpdate, 'id' | 'createdAt'>,
): Promise<FarmerUpdate | null> {
  const payload = await request<{ update?: FarmerUpdate }>('/api/farmer-update', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return payload?.update ? normalizeFarmerUpdate(payload.update) : null
}
