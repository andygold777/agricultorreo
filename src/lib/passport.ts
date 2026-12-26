import type { Farm, FarmRegion, Lang, PassportCheckIn } from '../types'
import { farmMatchesHarvest } from './products'
import { PR_PUEBLO_COUNT, projectPuertoRico, puertoRicoMunicipioPaths } from './pueblos'
import { fold } from './text'

const PASSPORT_KEY = 'agricultorreo-passport'
const VISITS_KEY = 'agricultorreo-community-visits'

export const PASSPORT_REGIONS: FarmRegion[] = ['Metro', 'Norte', 'Este', 'Centro', 'Sur', 'Oeste']

export type BadgeId = 'primer' | 'catador' | 'explorador' | 'amigo' | 'leyenda'

export interface PassportBadge {
  id: BadgeId
  emoji: string
  unlocked: boolean
}

export function loadPassport(): PassportCheckIn[] {
  try {
    const raw = localStorage.getItem(PASSPORT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as PassportCheckIn[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) =>
        item &&
        typeof item.farmId === 'string' &&
        typeof item.farmName === 'string' &&
        typeof item.visitedAt === 'string',
    )
  } catch {
    return []
  }
}

export function savePassport(checkIns: PassportCheckIn[]): void {
  localStorage.setItem(PASSPORT_KEY, JSON.stringify(checkIns))
}

export function loadCachedVisits(): Record<string, number> {
  try {
    const raw = localStorage.getItem(VISITS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, number>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveCachedVisits(visits: Record<string, number>): void {
  localStorage.setItem(VISITS_KEY, JSON.stringify(visits))
}

export function upsertCheckIn(
  current: PassportCheckIn[],
  farm: Farm,
  note: string,
): { next: PassportCheckIn[]; isNew: boolean } {
  const existing = current.find((item) => item.farmId === farm.id)
  const entry: PassportCheckIn = {
    farmId: farm.id,
    farmName: farm.name,
    municipality: farm.municipality,
    region: farm.region,
    visitedAt: existing?.visitedAt ?? new Date().toISOString(),
    note: note.trim() || existing?.note,
  }
  if (existing) {
    return {
      isNew: false,
      next: current.map((item) => (item.farmId === farm.id ? entry : item)),
    }
  }
  return { isNew: true, next: [entry, ...current] }
}

export function isCoffeeMountainFarm(farm: Farm): boolean {
  if (farmMatchesHarvest(farm, 'cafe-altura')) return true
  if (farm.region === 'Centro') return true
  const hay = fold([farm.name, farm.description, farm.specialties.join(' ')].join(' '))
  return hay.includes('montana') || hay.includes('cafe')
}

export function isFamilyAnimalFarm(farm: Farm): boolean {
  return farm.activities.includes('pet-animals') || farm.farmSize === 'pequena'
}

export function passportBadges(checkIns: PassportCheckIn[], farms: Farm[]): PassportBadge[] {
  const farmMap = new Map(farms.map((farm) => [farm.id, farm]))
  const visitedFarms = checkIns
    .map((item) => farmMap.get(item.farmId))
    .filter((farm): farm is Farm => Boolean(farm))
  const coffeeCount = visitedFarms.filter(isCoffeeMountainFarm).length
  const familyCount = visitedFarms.filter(isFamilyAnimalFarm).length
  const regions = new Set(checkIns.map((item) => item.region))

  return [
    { id: 'primer', emoji: '🌱', unlocked: checkIns.length >= 1 },
    { id: 'catador', emoji: '☕', unlocked: coffeeCount >= 2 },
    { id: 'explorador', emoji: '🐐', unlocked: familyCount >= 2 },
    { id: 'amigo', emoji: '🧺', unlocked: checkIns.length >= 5 },
    { id: 'leyenda', emoji: '🏆', unlocked: checkIns.length >= 10 && regions.size >= 3 },
  ]
}

export function passportTowns(farms: Farm[]): { name: string; region: FarmRegion }[] {
  const towns = new Map<string, { name: string; region: FarmRegion }>()
  for (const farm of farms) {
    const key = fold(farm.municipality)
    if (!towns.has(key)) towns.set(key, { name: farm.municipality, region: farm.region })
  }
  return [...towns.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export function formatVisitDate(iso: string, lang: Lang): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-PR', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ')
  let line = ''
  let cursor = y
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, cursor)
      line = word
      cursor += lineHeight
    } else {
      line = next
    }
  }
  if (line) ctx.fillText(line, x, cursor)
  return cursor
}

export interface StoryPin {
  lat: number
  lng: number
  label?: string
}

async function readyFonts() {
  try {
    await document.fonts.ready
  } catch {
    // Canvas can fall back to system fonts.
  }
}

function drawIsland(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  width: number,
  height: number,
  pins: StoryPin[],
  connectPins: boolean,
  farmTowns: string[] = [],
  visitedTowns: string[] = [],
) {
  const shapes = puertoRicoMunicipioPaths(width, height, 16)
  const farmSet = new Set(farmTowns.map((name) => fold(name)))
  const visitedSet = new Set(visitedTowns.map((name) => fold(name)))
  ctx.save()
  ctx.translate(originX, originY)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const shape of shapes) {
    const key = fold(shape.name)
    const path = new Path2D(shape.path)
    if (visitedSet.has(key)) ctx.fillStyle = '#F5B73B'
    else if (farmSet.has(key)) ctx.fillStyle = '#2A8C62'
    else ctx.fillStyle = '#1D332B'
    ctx.fill(path, 'evenodd')
    ctx.strokeStyle = 'rgba(245, 241, 232, 0.55)'
    ctx.lineWidth = 1.4
    ctx.stroke(path)
  }

  if (connectPins && pins.length >= 2) {
    ctx.beginPath()
    pins.forEach((pin, index) => {
      const point = projectPuertoRico(pin.lat, pin.lng, width, height, 16)
      if (index === 0) ctx.moveTo(point.x, point.y)
      else ctx.lineTo(point.x, point.y)
    })
    ctx.setLineDash([14, 12])
    ctx.strokeStyle = '#F5C451'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.setLineDash([])
  }

  for (const pin of pins) {
    const point = projectPuertoRico(pin.lat, pin.lng, width, height, 16)
    ctx.beginPath()
    ctx.fillStyle = 'rgba(233, 168, 37, 0.28)'
    ctx.arc(point.x, point.y, 16, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.fillStyle = '#F5F1E8'
    ctx.arc(point.x, point.y, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export async function createPassportStoryCard(options: {
  lang: Lang
  checkIns: PassportCheckIn[]
  badges: PassportBadge[]
  badgeLabels: Record<BadgeId, string>
  townsVisited: number
  townTotal?: number
  regionsVisited: number
  pins?: StoryPin[]
  routePins?: StoryPin[]
  farmTowns?: string[]
  visitedTowns?: string[]
  title?: string
}): Promise<Blob> {
  await readyFonts()
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  const gradient = ctx.createLinearGradient(0, 0, 0, 1920)
  gradient.addColorStop(0, '#0B1612')
  gradient.addColorStop(0.55, '#143628')
  gradient.addColorStop(1, '#0B1612')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1080, 1920)

  ctx.fillStyle = 'rgba(233, 168, 37, 0.12)'
  ctx.beginPath()
  ctx.arc(940, 160, 240, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(80, 1760, 220, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#F5F1E8'
  ctx.font = '800 44px "Instrument Serif", "Plus Jakarta Sans", sans-serif'
  ctx.fillText('Agricultorreo', 80, 130)
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = '#E9A825'
  ctx.fillText(
    options.title ?? (options.lang === 'en' ? '78 Towns Challenge' : 'Reto de los 78 Pueblos'),
    80,
    178,
  )

  const pins = options.routePins?.length ? options.routePins : (options.pins ?? [])
  drawIsland(
    ctx,
    24,
    206,
    1032,
    430,
    pins,
    Boolean(options.routePins?.length),
    options.farmTowns ?? [],
    options.visitedTowns ?? options.checkIns.map((stamp) => stamp.municipality),
  )

  ctx.fillStyle = '#F5F1E8'
  ctx.font = '800 92px "Instrument Serif", sans-serif'
  ctx.fillText(String(options.checkIns.length), 80, 730)
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(options.lang === 'en' ? 'farms visited' : 'fincas visitadas', 80, 778)

  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif'
  ctx.fillStyle = '#E9A825'
  const townTotal = options.townTotal ?? PR_PUEBLO_COUNT
  ctx.fillText(
    options.lang === 'en'
      ? `${options.checkIns.length} farms · ${options.townsVisited}/${townTotal} towns · ${options.regionsVisited}/6 regions`
      : `${options.checkIns.length} fincas · ${options.townsVisited}/${townTotal} pueblos · ${options.regionsVisited}/6 regiones`,
    80,
    828,
  )

  ctx.fillStyle = '#F5F1E8'
  ctx.font = '800 32px "Instrument Serif", sans-serif'
  ctx.fillText(options.lang === 'en' ? 'Stamps' : 'Sellos', 80, 900)

  let y = 960
  const stamps = options.checkIns.slice(0, 6)
  if (stamps.length === 0) {
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif'
    ctx.fillStyle = '#E9A825'
    ctx.fillText(
      options.lang === 'en' ? 'Your first farm stamp is waiting.' : 'Tu primer sello de finca te espera.',
      80,
      y,
    )
    y += 60
  } else {
    for (const stamp of stamps) {
      ctx.fillStyle = 'rgba(245, 241, 232, 0.1)'
      roundRect(ctx, 80, y - 36, 920, 78, 24)
      ctx.fill()
      ctx.fillStyle = '#F5F1E8'
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(stamp.farmName, 110, y)
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif'
      ctx.fillStyle = '#E9A825'
      ctx.fillText(`${stamp.municipality} · ${stamp.region}`, 110, y + 28)
      y += 96
    }
  }

  y += 16
  ctx.fillStyle = '#F5F1E8'
  ctx.font = '800 32px "Instrument Serif", sans-serif'
  ctx.fillText(options.lang === 'en' ? 'Badges' : 'Insignias', 80, y)
  y += 50
  for (const badge of options.badges) {
    ctx.globalAlpha = badge.unlocked ? 1 : 0.38
    ctx.fillStyle = '#F5F1E8'
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif'
    wrapText(ctx, options.badgeLabels[badge.id], 80, y, 900, 36)
    y += 46
    ctx.globalAlpha = 1
  }

  ctx.fillStyle = '#F5F1E8'
  ctx.font = '800 26px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('AGRICULTORREO  ·  0% INTERMEDIARIOS', 80, 1840)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not render passport card')
  return blob
}

export async function createRouteStoryCard(options: {
  lang: Lang
  farms: Farm[]
  milesLabel: string
}): Promise<Blob> {
  const checkIns: PassportCheckIn[] = options.farms.map((farm) => ({
    farmId: farm.id,
    farmName: farm.name,
    municipality: farm.municipality,
    region: farm.region,
    visitedAt: new Date().toISOString(),
  }))
  return createPassportStoryCard({
    lang: options.lang,
    checkIns,
    badges: [],
    badgeLabels: {
      primer: '',
      catador: '',
      explorador: '',
      amigo: '',
      leyenda: '',
    },
    townsVisited: new Set(options.farms.map((farm) => farm.municipality)).size,
    regionsVisited: new Set(options.farms.map((farm) => farm.region)).size,
    routePins: options.farms.map((farm) => ({ lat: farm.lat, lng: farm.lng, label: farm.name })),
    farmTowns: options.farms.map((farm) => farm.municipality),
    visitedTowns: options.farms.map((farm) => farm.municipality),
    title:
      options.lang === 'en'
        ? `My farm hop · ${options.milesLabel}`
        : `Mi Chinchorreo · ${options.milesLabel}`,
  })
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

export async function downloadPassportStoryCard(blob: Blob, filename: string): Promise<void> {
  const file = new File([blob], filename, { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Agricultorreo' })
      return
    } catch {
      // Fall through to a regular download if sharing is cancelled or unavailable.
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
