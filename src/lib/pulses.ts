import type { CommunityPulse, PulseTag } from '../types'

const LOCAL_KEY = 'agricultorreo-pulses'
const TAGS: PulseTag[] = ['open', 'harvest', 'ath', 'closed', 'low_car', 'needs_4x4']

export function normalizePulse(raw: Partial<CommunityPulse> | null | undefined): CommunityPulse | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.placeId !== 'string') return null
  const placeType =
    raw.placeType === 'market' || raw.placeType === 'pescaderia' ? raw.placeType : 'farm'
  return {
    id: raw.id,
    placeId: raw.placeId,
    placeType,
    tags: Array.isArray(raw.tags) ? raw.tags.filter((tag): tag is PulseTag => TAGS.includes(tag as PulseTag)) : [],
    createdAt: raw.createdAt || new Date().toISOString(),
  }
}

export function loadLocalPulses(): CommunityPulse[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CommunityPulse[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizePulse).filter((item): item is CommunityPulse => Boolean(item))
  } catch {
    return []
  }
}

export function saveLocalPulse(pulse: CommunityPulse): CommunityPulse[] {
  const next = [pulse, ...loadLocalPulses().filter((item) => item.id !== pulse.id)].slice(0, 200)
  localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
  return next
}

export function latestPulse(pulses: CommunityPulse[], placeId: string): CommunityPulse | null {
  return pulses.find((item) => item.placeId === placeId) ?? null
}

export function mergePulses(remote: CommunityPulse[] | null): CommunityPulse[] {
  const byId = new Map<string, CommunityPulse>()
  for (const item of [...(remote ?? []), ...loadLocalPulses()]) byId.set(item.id, item)
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function livePulsePlaceIds(pulses: CommunityPulse[], now = Date.now()): string[] {
  const cutoff = now - 24 * 60 * 60 * 1000
  return [
    ...new Set(
      pulses
        .filter((pulse) => Date.parse(pulse.createdAt) >= cutoff && !pulse.tags.includes('closed'))
        .map((pulse) => pulse.placeId),
    ),
  ]
}
