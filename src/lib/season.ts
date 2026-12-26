import type { Farm } from '../types'
import { farmHaystack } from './products'
import { fold } from './text'

export type SeasonItemId =
  | 'cafe-altura'
  | 'gandules'
  | 'citricos'
  | 'calabaza'
  | 'parcha'
  | 'recao'

export interface SeasonItem {
  id: SeasonItemId
  emoji: string
  labelEs: string
  labelEn: string
}

export interface SeasonWindow {
  id: string
  months: number[]
  titleEs: string
  titleEn: string
  items: SeasonItem[]
}

const WINTER_ITEMS: SeasonItem[] = [
  { id: 'cafe-altura', emoji: '☕', labelEs: 'Café de altura', labelEn: 'Mountain coffee' },
  { id: 'gandules', emoji: '🟢', labelEs: 'Gandules frescos', labelEn: 'Fresh pigeon peas' },
  { id: 'citricos', emoji: '🍊', labelEs: 'Chinas y toronjas', labelEn: 'Oranges and grapefruit' },
  { id: 'calabaza', emoji: '🎃', labelEs: 'Calabaza', labelEn: 'Pumpkin' },
  { id: 'parcha', emoji: '💛', labelEs: 'Parcha', labelEn: 'Passion fruit' },
  { id: 'recao', emoji: '🌿', labelEs: 'Cilantro y recao', labelEn: 'Cilantro and recao' },
]

const SEASONS: SeasonWindow[] = [
  {
    id: 'invierno',
    months: [12, 1],
    titleEs: 'En temporada en Puerto Rico',
    titleEn: 'In season in Puerto Rico',
    items: WINTER_ITEMS,
  },
  {
    id: 'primavera',
    months: [2, 3, 4],
    titleEs: 'En temporada en Puerto Rico',
    titleEn: 'In season in Puerto Rico',
    items: [
      { id: 'cafe-altura', emoji: '☕', labelEs: 'Café de altura', labelEn: 'Mountain coffee' },
      { id: 'citricos', emoji: '🍊', labelEs: 'Chinas y toronjas', labelEn: 'Oranges and grapefruit' },
      { id: 'recao', emoji: '🌿', labelEs: 'Cilantro y recao', labelEn: 'Cilantro and recao' },
      { id: 'parcha', emoji: '💛', labelEs: 'Parcha', labelEn: 'Passion fruit' },
    ],
  },
  {
    id: 'verano',
    months: [5, 6, 7, 8],
    titleEs: 'En temporada en Puerto Rico',
    titleEn: 'In season in Puerto Rico',
    items: [
      { id: 'parcha', emoji: '💛', labelEs: 'Parcha', labelEn: 'Passion fruit' },
      { id: 'calabaza', emoji: '🎃', labelEs: 'Calabaza', labelEn: 'Pumpkin' },
      { id: 'recao', emoji: '🌿', labelEs: 'Cilantro y recao', labelEn: 'Cilantro and recao' },
    ],
  },
  {
    id: 'otono',
    months: [9, 10, 11],
    titleEs: 'En temporada en Puerto Rico',
    titleEn: 'In season in Puerto Rico',
    items: [
      { id: 'cafe-altura', emoji: '☕', labelEs: 'Café de altura', labelEn: 'Mountain coffee' },
      { id: 'gandules', emoji: '🟢', labelEs: 'Gandules frescos', labelEn: 'Fresh pigeon peas' },
      { id: 'calabaza', emoji: '🎃', labelEs: 'Calabaza', labelEn: 'Pumpkin' },
      { id: 'recao', emoji: '🌿', labelEs: 'Cilantro y recao', labelEn: 'Cilantro and recao' },
    ],
  },
]

function hasWord(haystack: string, word: string): boolean {
  return new RegExp(`(?:^|[^a-z0-9])${word}(?:$|[^a-z0-9])`).test(haystack)
}

function isCoffeeFarm(farm: Farm): boolean {
  const identity = fold([farm.name, farm.specialties.join(' ')].join(' '))
  return /\b(cafe|coffee|cafetal)\b/.test(identity)
}

export function currentSeason(date = new Date()): SeasonWindow {
  const month = date.getMonth() + 1
  return SEASONS.find((season) => season.months.includes(month)) ?? SEASONS[0]
}

export function farmMatchesSeasonItem(farm: Farm, item: SeasonItemId): boolean {
  const haystack = farmHaystack(farm)
  if (item === 'cafe-altura') return isCoffeeFarm(farm)
  if (item === 'gandules') return haystack.includes('gandul')
  if (item === 'citricos') {
    return hasWord(haystack, 'china') || hasWord(haystack, 'chinas') || haystack.includes('toronja') || haystack.includes('mandarina')
  }
  if (item === 'calabaza') return haystack.includes('calabaza')
  if (item === 'parcha') return haystack.includes('parcha')
  return haystack.includes('cilantr') || haystack.includes('recao') || haystack.includes('culantro')
}

export function farmMatchesSeason(farm: Farm, item: SeasonItemId | 'all' | null, date = new Date()): boolean {
  if (!item) return true
  const season = currentSeason(date)
  if (item === 'all') return season.items.some((entry) => farmMatchesSeasonItem(farm, entry.id))
  return farmMatchesSeasonItem(farm, item)
}

export function seasonItemLabel(item: SeasonItem, lang: 'es' | 'en'): string {
  return lang === 'en' ? item.labelEn : item.labelEs
}
