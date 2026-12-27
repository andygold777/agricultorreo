import fincas from '../data/fincas.json'
import type {
  CategoryFilter,
  Farm,
  FarmCategory,
  FarmRegion,
  ActivityId,
  ConsumerChip,
  ExperienceChipId,
  FarmTagId,
  HarvestId,
  NewFarmInput,
  ProductChipId,
  RadiusFilter,
  RegionFilter,
  SizeFilter,
  SortMode,
  UserOrigin,
} from '../types'
import { deriveActivities, farmMatchesExperience, isActivityId } from './activities'
import { farmSellsWeeklyStaples } from './staples'
import { cleanText } from './contact'
import { farmMatchesHarvest, farmMatchesProduct, farmMatchesTag } from './products'
import { matchFarmProduce } from './produceSearch'
import { findPueblo } from './pueblos'
import { fold, slugify } from './text'
import { haversineMiles, isNearSanJuan } from './geo'

interface RawFarm {
  id: string
  name: string
  farmerName?: string
  municipality: string
  region: FarmRegion
  category: FarmCategory | 'compra'
  farmSize: Farm['farmSize']
  specialties: string[]
  description: string
  whatToBuy: string
  whatToDo: string
  address: string
  googleMapsQuery: string
  lat: number
  lng: number
  phone?: string
  email?: string
  website?: string
  social?: string
  reservationNote?: string
  hours?: string
  source?: string
  custom?: boolean
  activities?: ActivityId[]
  overnightStay?: boolean
  lodgingType?: string
  lodgingDescription?: string
  lodgingDescriptionEn?: string
  bookingUrl?: string
}

export function normalizeFarm(raw: RawFarm): Farm {
  const category: FarmCategory = raw.category === 'compra' ? 'comprar' : raw.category
  const farm = {
    id: raw.id,
    name: raw.name,
    farmerName: cleanText(raw.farmerName),
    municipality: raw.municipality,
    region: raw.region,
    category,
    farmSize: raw.farmSize,
    specialties: raw.specialties ?? [],
    description: raw.description,
    whatToBuy: raw.whatToBuy,
    whatToDo: raw.whatToDo,
    address: raw.address,
    googleMapsQuery: raw.googleMapsQuery,
    lat: raw.lat,
    lng: raw.lng,
    phone: cleanText(raw.phone),
    email: cleanText(raw.email),
    website: cleanText(raw.website),
    social: cleanText(raw.social),
    reservationNote: cleanText(raw.reservationNote),
    hours: cleanText(raw.hours) || cleanText(raw.reservationNote),
    source: cleanText(raw.source),
    custom: raw.custom,
    activities: [] as ActivityId[],
    overnightStay: Boolean(raw.overnightStay),
    lodgingType: cleanText(raw.lodgingType),
    lodgingDescription: cleanText(raw.lodgingDescription),
    lodgingDescriptionEn: cleanText(raw.lodgingDescriptionEn),
    bookingUrl: cleanText(raw.bookingUrl),
  }
  const saved = (raw.activities ?? []).filter(isActivityId)
  farm.activities = saved.length > 0 ? saved : deriveActivities(farm)
  return farm
}

export const BASE_FARMS: Farm[] = (fincas as RawFarm[]).map(normalizeFarm)

export function farmMatchesSearch(farm: Farm, query: string): boolean {
  const needle = fold(query)
  if (!needle) return true
  return matchFarmProduce(farm, query).matches
}

export interface FarmQuery {
  query: string
  category: CategoryFilter
  region: RegionFilter
  size: SizeFilter
  product: ProductChipId | null
  harvest: HarvestId | null
  tag: FarmTagId | null
  experience: ExperienceChipId | null
  consumer: ConsumerChip | null
  nearSanJuan: boolean
  favoritesOnly: boolean
  favoriteIds: string[]
  origin: UserOrigin | null
  radius: RadiusFilter
  sort: SortMode
}

export function filterFarms(farms: Farm[], filters: FarmQuery): Farm[] {
  const favoriteSet = new Set(filters.favoriteIds)
  const next = farms.filter((farm) => {
    if (filters.favoritesOnly && !favoriteSet.has(farm.id)) return false
    if (filters.category !== 'todas' && farm.category !== filters.category) return false
    if (filters.region !== 'toda' && farm.region !== filters.region) return false
    if (filters.size !== 'todas' && farm.farmSize !== filters.size) return false
    if (!farmMatchesProduct(farm, filters.product)) return false
    if (!farmMatchesHarvest(farm, filters.harvest)) return false
    if (!farmMatchesTag(farm, filters.tag)) return false
    if (!farmMatchesExperience(farm, filters.experience)) return false
    if (!farmMatchesConsumer(farm, filters.consumer)) return false
    if (filters.nearSanJuan && !isNearSanJuan(farm)) return false
    if (!farmMatchesSearch(farm, filters.query)) return false
    if (filters.origin && filters.radius !== 'toda') {
      if (haversineMiles(filters.origin, farm) > filters.radius) return false
    }
    return true
  })

  if (filters.sort === 'cerca' && filters.origin) {
    return [...next].sort(
      (a, b) => haversineMiles(filters.origin!, a) - haversineMiles(filters.origin!, b),
    )
  }
  return next
}

export function farmMatchesConsumer(farm: Farm, chip: ConsumerChip | null): boolean {
  if (!chip || chip === 'todo') return true
  if (chip === 'animales') return farm.activities.includes('pet-animals')
  if (chip === 'cafe-cacao') {
    return farmMatchesExperience(farm, 'cafe-altura') || farmMatchesExperience(farm, 'cacao-chocolate')
  }
  if (chip === 'cosecha') return farm.activities.includes('harvest-upick')
  if (chip === 'almuerzo') return farm.activities.includes('farm-lunch')
  if (chip === 'flores') return farm.activities.includes('flowers-gardens')
  if (chip === 'tours') return farm.activities.includes('walking-tour')
  if (chip === 'compra-semana') return farmSellsWeeklyStaples(farm)
  if (chip === 'mercados-hoy' || chip === 'pescaderias' || chip === 'excedente') return true
  if (chip === 'quedarse') return Boolean(farm.overnightStay)
  return farm.activities.includes('farm-stand') || farm.category === 'comprar' || farm.category === 'ambos'
}

export function farmsByIds(farms: Farm[], ids: string[]): Farm[] {
  const map = new Map(farms.map((farm) => [farm.id, farm]))
  return ids.map((id) => map.get(id)).filter((farm): farm is Farm => Boolean(farm))
}

export interface TownOption {
  name: string
  lat: number
  lng: number
  region: FarmRegion
}

export function townOptions(farms: Farm[]): TownOption[] {
  const buckets = new Map<string, { name: string; lat: number; lng: number; region: FarmRegion; n: number }>()
  for (const farm of farms) {
    const key = fold(farm.municipality)
    const current = buckets.get(key)
    if (!current) {
      buckets.set(key, {
        name: farm.municipality,
        lat: farm.lat,
        lng: farm.lng,
        region: farm.region,
        n: 1,
      })
    } else {
      current.lat += farm.lat
      current.lng += farm.lng
      current.n += 1
    }
  }
  return [...buckets.values()]
    .map((town) => ({
      name: town.name,
      lat: town.lat / town.n,
      lng: town.lng / town.n,
      region: town.region,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export function guessTownLocation(
  municipality: string,
  farms: Farm[] = BASE_FARMS,
): { lat: number; lng: number; region?: FarmRegion } {
  const key = fold(municipality)
  const town = townOptions(farms).find((item) => fold(item.name) === key)
  if (town) return town
  const pueblo = findPueblo(municipality)
  if (pueblo) return { lat: pueblo.lat, lng: pueblo.lng, region: pueblo.region }
  return { lat: 18.2208, lng: -66.45 }
}

export function createCustomFarm(input: NewFarmInput, existingIds: string[]): Farm {
  const guessed = guessTownLocation(input.municipality)
  const lat = input.lat ?? guessed.lat
  const lng = input.lng ?? guessed.lng
  const baseId = `custom-${slugify(input.name) || 'finca'}`
  let id = baseId
  let n = 2
  while (existingIds.includes(id)) {
    id = `${baseId}-${n}`
    n += 1
  }
  const specialties = input.specialties
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  const notes = input.notes.trim()
  const farmerName = input.farmerName.trim()
  const googleMapsQuery =
    input.lat != null && input.lng != null
      ? `${lat},${lng}`
      : `${input.name.trim()}, ${input.municipality.trim()}, Puerto Rico`

  return {
    id,
    name: input.name.trim(),
    farmerName: farmerName || undefined,
    municipality: input.municipality.trim(),
    region: input.region,
    category: input.category,
    farmSize: input.farmSize,
    specialties: specialties.length > 0 ? specialties : ['Finca local'],
    description:
      notes ||
      `${input.name.trim()} es una finca en ${input.municipality.trim()} añadida por la comunidad de Agricultorreo.`,
    whatToBuy: specialties.length > 0 ? specialties.join(', ') : 'Pregunta en la finca por la cosecha del día.',
    whatToDo:
      input.category === 'comprar'
        ? 'Compra directa al agricultor. Confirma horario antes de salir.'
        : 'Visita, conoce a quien siembra y disfruta el campo puertorriqueño.',
    address: `${input.municipality.trim()}, Puerto Rico`,
    googleMapsQuery,
    lat,
    lng,
    phone: cleanText(input.phone),
    reservationNote: 'Confirma horario y disponibilidad antes de salir.',
    source: 'Comunidad',
    custom: true,
    activities:
      input.activities.length > 0
        ? input.activities
        : deriveActivities({
            name: input.name,
            category: input.category,
            description: notes,
            whatToBuy: specialties.join(', '),
            whatToDo: notes,
            specialties,
          }),
  }
}
