import type { CommunityCheckIn, Lang, PracticalTagId } from '../types'
import { isPracticalTag } from './practicalTags'

const LOCAL_KEY = 'agricultorreo-community-checkins'

export const SEED_CHECKINS: CommunityCheckIn[] = [
  {
    id: 'seed-neo-jibairo',
    farmId: 'finca-neo-jibairo',
    visitorName: 'Camila R.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café de la finca y jugo de parchita',
    roadTip: 'Llega temprano; el Café Jardín se llena después del mediodía.',
    tags: ['ath_movil', 'kid_friendly', 'arrive_early'],
    createdAt: '2026-12-24T15:20:00.000Z',
  },
  {
    id: 'seed-hacienda-munoz',
    farmId: 'hacienda-munoz',
    visitorName: 'Luis M.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café recién tostado de la hacienda',
    roadTip: 'La PR-181 tiene curvas; mejor de día.',
    tags: ['arrive_early', 'shaded_breezy'],
    createdAt: '2026-12-23T18:05:00.000Z',
  },
  {
    id: 'seed-guacabo',
    farmId: 'frutos-del-guacabo',
    visitorName: 'Andrea V.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Queso de cabra, recao y vegetales de la tienda',
    roadTip: 'Carro bajito entra bien hasta la tienda.',
    tags: ['ath_movil', 'low_car', 'kid_friendly'],
    createdAt: '2026-12-22T16:40:00.000Z',
  },
  {
    id: 'seed-san-pedro',
    farmId: 'hacienda-san-pedro',
    visitorName: 'José P.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café de especialidad y un postre del coffee shop',
    roadTip: 'En la montaña refresca; lleva una capita.',
    tags: ['shaded_breezy', 'arrive_early', 'needs_4x4'],
    createdAt: '2026-12-21T14:10:00.000Z',
  },
  {
    id: 'seed-pastoreo',
    farmId: 'finca-pastoreo',
    visitorName: 'Sofía L.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Pizza artesanal y mantecado de la finca',
    roadTip: 'Buena parada familiar cerca del área metro.',
    tags: ['kid_friendly', 'low_car', 'ath_movil'],
    createdAt: '2026-12-20T17:30:00.000Z',
  },
]

export function normalizeCheckIn(raw: Partial<CommunityCheckIn> | null | undefined): CommunityCheckIn | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.farmId !== 'string') return null
  return {
    id: raw.id,
    farmId: raw.farmId,
    visitorName: raw.visitorName?.trim() || undefined,
    photoDataUrl: raw.photoDataUrl || undefined,
    boughtToday: raw.boughtToday?.trim() || undefined,
    roadTip: raw.roadTip?.trim() || undefined,
    tags: Array.isArray(raw.tags) ? raw.tags.filter(isPracticalTag) : [],
    createdAt: raw.createdAt || new Date().toISOString(),
    verified: Boolean(raw.verified),
    lat: typeof raw.lat === 'number' ? raw.lat : undefined,
    lng: typeof raw.lng === 'number' ? raw.lng : undefined,
    temperatureF: typeof raw.temperatureF === 'number' ? raw.temperatureF : undefined,
  }
}

export function loadLocalCheckIns(): CommunityCheckIn[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CommunityCheckIn[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeCheckIn).filter((item): item is CommunityCheckIn => Boolean(item))
  } catch {
    return []
  }
}

export function saveLocalCheckIn(checkIn: CommunityCheckIn): CommunityCheckIn[] {
  const next = [checkIn, ...loadLocalCheckIns().filter((item) => item.id !== checkIn.id)].slice(0, 80)
  localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
  return next
}

export function mergeFarmCheckIns(farmId: string, remote: CommunityCheckIn[] | null): CommunityCheckIn[] {
  const local = loadLocalCheckIns().filter((item) => item.farmId === farmId)
  const seed = SEED_CHECKINS.filter((item) => item.farmId === farmId)
  const source = remote && remote.length > 0 ? remote : seed
  const byId = new Map<string, CommunityCheckIn>()
  for (const item of [...local, ...source]) byId.set(item.id, item)
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function aggregateTags(checkIns: CommunityCheckIn[]): Record<PracticalTagId, number> {
  const counts = {
    ath_movil: 0,
    low_car: 0,
    needs_4x4: 0,
    kid_friendly: 0,
    arrive_early: 0,
    shaded_breezy: 0,
  }
  for (const checkIn of checkIns) {
    for (const tag of checkIn.tags) counts[tag] += 1
  }
  return counts
}

export function relativeVisitTime(iso: string, lang: Lang): string {
  const delta = Date.now() - new Date(iso).getTime()
  const minutes = Math.max(1, Math.round(delta / 60000))
  if (minutes < 60) return lang === 'en' ? `${minutes}m ago` : `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return lang === 'en' ? `${hours}h ago` : `hace ${hours} h`
  const days = Math.round(hours / 24)
  return lang === 'en' ? `${days}d ago` : `hace ${days} d`
}
