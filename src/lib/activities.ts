import type { ActivityId, ExperienceChipId, Farm, HarvestId } from '../types'
import { farmHaystack, farmMatchesHarvest } from './products'
import { fold } from './text'

export const ACTIVITIES: {
  id: ActivityId
  emoji: string
}[] = [
  { id: 'pet-animals', emoji: '🐐' },
  { id: 'tractor-wagon', emoji: '🚜' },
  { id: 'walking-tour', emoji: '🥾' },
  { id: 'harvest-upick', emoji: '🍓' },
  { id: 'flowers-gardens', emoji: '🌸' },
  { id: 'farm-lunch', emoji: '🍽️' },
  { id: 'workshops-events', emoji: '🎨' },
  { id: 'farm-stand', emoji: '🛍️' },
]

export const EXPERIENCE_CHIPS: {
  id: ExperienceChipId
  emoji: string
}[] = [
  { id: 'pet-animals', emoji: '🐐' },
  { id: 'tractor-wagon', emoji: '🚜' },
  { id: 'walking-tour', emoji: '🥾' },
  { id: 'harvest-upick', emoji: '🍓' },
  { id: 'flowers-gardens', emoji: '🌸' },
  { id: 'farm-lunch', emoji: '🍽️' },
  { id: 'workshops-events', emoji: '🎨' },
  { id: 'cafe-altura', emoji: '☕' },
  { id: 'cacao-chocolate', emoji: '🍫' },
  { id: 'quesos-vaquerias', emoji: '🧀' },
  { id: 'miel-abejas', emoji: '🍯' },
  { id: 'cajas-agricolas', emoji: '📦' },
]

const HARVEST_FOR_CHIP: Partial<Record<ExperienceChipId, HarvestId>> = {
  'cafe-altura': 'cafe-altura',
  'cacao-chocolate': 'cacao-boricua',
  'quesos-vaquerias': 'quesos-artesanales',
  'miel-abejas': 'miel-cruda',
  'cajas-agricolas': 'cajas-agricolas',
}

function farmText(
  farm: Pick<Farm, 'name' | 'description' | 'whatToBuy' | 'whatToDo' | 'specialties' | 'reservationNote'>,
  includeName = true,
): string {
  return fold(
    [
      includeName ? farm.name : '',
      farm.description,
      farm.whatToBuy,
      farm.whatToDo,
      farm.reservationNote ?? '',
      farm.specialties.join(' '),
    ].join(' '),
  )
}

function hasAny(haystack: string, needles: string[]): boolean {
  return needles.some((needle) => haystack.includes(needle))
}

function hasWord(haystack: string, word: string): boolean {
  return new RegExp(`(?:^|[^a-z0-9])${word}(?:$|[^a-z0-9])`).test(haystack)
}

export function deriveActivities(
  farm: Pick<
    Farm,
    | 'name'
    | 'category'
    | 'description'
    | 'whatToBuy'
    | 'whatToDo'
    | 'specialties'
    | 'reservationNote'
  >,
): ActivityId[] {
  const haystack = farmText(farm)
  const activities: ActivityId[] = []

  if (
    hasAny(haystack, [
      'animales de granja',
      'alimentar animales',
      'alimentar becerros',
      'interaccion con cabras',
      'interaccion con animales',
      'moo cuddling',
      'caballos',
      'siembra y animales',
    ])
  ) {
    activities.push('pet-animals')
  }

  if (hasAny(haystack, ['carreta', 'tractor', 'paseo en tren'])) {
    activities.push('tractor-wagon')
  }

  if (
    hasWord(haystack, 'tour') ||
    hasWord(haystack, 'tours') ||
    hasAny(haystack, [
      'recorrido',
      'caminata',
      'caminar entre',
      'visita educativa',
      'conocer colmenas',
    ])
  ) {
    activities.push('walking-tour')
  }

  if (hasAny(haystack, ['cosechar', 'recoge frut', 'u-pick', 'dia de cosecha'])) {
    activities.push('harvest-upick')
  }

  const gardenText = farmText(farm, false)
  if (
    hasAny(gardenText, [
      'flores',
      'plantas ornamental',
      'girasol',
      'flor de jamaica',
      'jardin botanico',
    ])
  ) {
    activities.push('flowers-gardens')
  }

  if (
    hasAny(haystack, [
      'almuerzo',
      'brunch',
      'pizza',
      'degust',
      'desayuno',
      'fogon',
      'coffee shop',
      'cafeteria',
      'merienda',
      'farm-to-table',
      'food truck',
    ])
  ) {
    activities.push('farm-lunch')
  }

  if (
    hasAny(haystack, ['taller', 'painting', 'yoga', 'picnic', 'workshop']) ||
    (haystack.includes('abeja') && haystack.includes('educativo'))
  ) {
    activities.push('workshops-events')
  }

  if (
    farm.category === 'comprar' ||
    farm.category === 'ambos' ||
    hasAny(haystack, ['compra directa', 'tienda', 'mercado', 'caja', 'canasta'])
  ) {
    activities.push('farm-stand')
  }

  return activities
}

export function farmMatchesExperience(farm: Farm, chip: ExperienceChipId | null): boolean {
  if (!chip) return true
  if (chip === 'quesos-vaquerias') {
    return farmMatchesHarvest(farm, 'quesos-artesanales') || farmHaystack(farm).includes('vaquer')
  }
  const harvest = HARVEST_FOR_CHIP[chip]
  if (harvest) return farmMatchesHarvest(farm, harvest)
  return farm.activities.includes(chip as ActivityId)
}

export function isActivityId(value: string): value is ActivityId {
  return ACTIVITIES.some((item) => item.id === value)
}
