import type { FarmerLiveStatus, FarmerUpdate } from '../types'

const LOCAL_KEY = 'agricultorreo-farmer-updates'

export const HARVEST_CHIPS = [
  'cafe',
  'gandules',
  'parcha',
  'platano',
  'aguacate',
  'miel',
  'queso',
  'recao',
  'flores',
  'calabaza',
  'citricos',
] as const

export const FARMER_ACTIVITY_CHIPS = [
  'walk',
  'animals',
  'harvest',
  'lunch',
  'tractor',
  'flowers',
  'event',
] as const

export const SEED_FARMER_UPDATES: FarmerUpdate[] = [
  {
    id: 'farmer-hacienda-munoz',
    farmId: 'hacienda-munoz',
    farmName: 'Hacienda Muñoz',
    municipality: 'San Lorenzo',
    harvests: ['cafe', 'platano', 'citricos'],
    customHarvest: 'Café de altura recién tostado en la hacienda',
    activities: ['walk', 'harvest', 'lunch'],
    notice: 'Este fin de semana hay tour por el cafetal y café colao desde las 9 AM.',
    liveStatus: 'open',
    createdAt: '2026-12-25T12:20:00.000Z',
  },
  {
    id: 'farmer-neo-jibairo',
    farmId: 'finca-neo-jibairo',
    farmName: 'Finca Neo Jibairo',
    municipality: 'Río Grande',
    harvests: ['cafe', 'parcha', 'miel'],
    customHarvest: 'Parcha de temporada y miel cruda de la finca',
    activities: ['walk', 'animals', 'flowers'],
    notice: 'El Café Jardín abre temprano; llega antes del mediodía para mesa con sombra.',
    liveStatus: 'normal',
    createdAt: '2026-12-25T12:30:00.000Z',
  },
]

export function normalizeFarmerUpdate(raw: Partial<FarmerUpdate> | null | undefined): FarmerUpdate | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.farmId !== 'string') return null
  const liveStatus: FarmerLiveStatus =
    raw.liveStatus === 'open' || raw.liveStatus === 'closed' ? raw.liveStatus : 'normal'
  return {
    id: raw.id,
    farmId: raw.farmId,
    farmName: raw.farmName || '',
    municipality: raw.municipality || '',
    harvests: Array.isArray(raw.harvests) ? raw.harvests.filter((item) => typeof item === 'string') : [],
    customHarvest: raw.customHarvest?.trim() || undefined,
    photoDataUrl: raw.photoDataUrl || undefined,
    activities: Array.isArray(raw.activities) ? raw.activities.filter((item) => typeof item === 'string') : [],
    notice: raw.notice?.trim() || undefined,
    liveStatus,
    surplusThisWeek: Boolean(raw.surplusThisWeek),
    surplusNote: raw.surplusNote?.trim() || undefined,
    surplusPriceNote: raw.surplusPriceNote?.trim() || undefined,
    createdAt: raw.createdAt || new Date().toISOString(),
  }
}

export function loadLocalFarmerUpdates(): FarmerUpdate[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as FarmerUpdate[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeFarmerUpdate).filter((item): item is FarmerUpdate => Boolean(item))
  } catch {
    return []
  }
}

export function saveLocalFarmerUpdate(update: FarmerUpdate): FarmerUpdate[] {
  const next = [update, ...loadLocalFarmerUpdates().filter((item) => item.farmId !== update.farmId)].slice(0, 80)
  localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
  return next
}

export function mergeFarmerUpdates(remote: FarmerUpdate[] | null): FarmerUpdate[] {
  const local = loadLocalFarmerUpdates()
  const source = remote && remote.length > 0 ? remote : SEED_FARMER_UPDATES
  const byFarm = new Map<string, FarmerUpdate>()
  for (const item of [...SEED_FARMER_UPDATES, ...source, ...local]) {
    const current = byFarm.get(item.farmId)
    if (!current || item.createdAt >= current.createdAt) byFarm.set(item.farmId, item)
  }
  return [...byFarm.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function latestFarmerUpdate(updates: FarmerUpdate[], farmId: string): FarmerUpdate | null {
  return updates.find((item) => item.farmId === farmId) ?? null
}

export function farmerDirectLink(farmId: string): string {
  const url = new URL(window.location.href)
  url.searchParams.set('agricultor', farmId)
  return url.toString()
}
