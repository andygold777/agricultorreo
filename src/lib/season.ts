import type { Farm } from '../types'
import { farmHaystack } from './products'
import { fold } from './text'

export type SeasonItemId =
  | 'cafe-cordillera'
  | 'citricos-aguacate'
  | 'viandas'
  | 'huevos'
  | 'miel'
  | 'queso'
  | 'vegetales-recao'

export interface SeasonItem {
  id: SeasonItemId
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

const YEAR_STAPLES: SeasonItem[] = [
  { id: 'viandas', labelEs: 'Viandas y plátanos', labelEn: 'Viandas and plantains' },
  { id: 'huevos', labelEs: 'Huevos de patio', labelEn: 'Yard eggs' },
  { id: 'miel', labelEs: 'Miel cruda', labelEn: 'Raw honey' },
  { id: 'queso', labelEs: 'Queso del país', labelEn: 'Local cheese' },
  { id: 'vegetales-recao', labelEs: 'Vegetales y recao', labelEn: 'Vegetables and recao' },
]

const SEASONS: SeasonWindow[] = [
  {
    id: 'invierno',
    months: [12, 1, 2],
    titleEs: 'Cosecha de Temporada en PR',
    titleEn: 'Seasonal harvest in PR',
    items: [
      { id: 'cafe-cordillera', labelEs: 'Café de la Cordillera', labelEn: 'Cordillera coffee' },
      { id: 'citricos-aguacate', labelEs: 'Cítricos y aguacates', labelEn: 'Citrus and avocados' },
      ...YEAR_STAPLES,
    ],
  },
  {
    id: 'primavera',
    months: [3, 4, 5],
    titleEs: 'Cosecha de Temporada en PR',
    titleEn: 'Seasonal harvest in PR',
    items: [
      { id: 'citricos-aguacate', labelEs: 'Cítricos y aguacates', labelEn: 'Citrus and avocados' },
      { id: 'cafe-cordillera', labelEs: 'Café de la Cordillera', labelEn: 'Cordillera coffee' },
      ...YEAR_STAPLES,
    ],
  },
  {
    id: 'verano',
    months: [6, 7, 8, 9],
    titleEs: 'Cosecha de Temporada en PR',
    titleEn: 'Seasonal harvest in PR',
    items: [
      { id: 'citricos-aguacate', labelEs: 'Cítricos y aguacates', labelEn: 'Citrus and avocados' },
      ...YEAR_STAPLES,
    ],
  },
  {
    id: 'otono',
    months: [10, 11],
    titleEs: 'Cosecha de Temporada en PR',
    titleEn: 'Seasonal harvest in PR',
    items: [
      { id: 'cafe-cordillera', labelEs: 'Café de la Cordillera', labelEn: 'Cordillera coffee' },
      { id: 'citricos-aguacate', labelEs: 'Cítricos y aguacates', labelEn: 'Citrus and avocados' },
      ...YEAR_STAPLES,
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
  if (item === 'cafe-cordillera') return isCoffeeFarm(farm)
  if (item === 'citricos-aguacate') {
    return (
      hasWord(haystack, 'china') ||
      hasWord(haystack, 'chinas') ||
      haystack.includes('toronja') ||
      haystack.includes('mandarina') ||
      haystack.includes('citric') ||
      haystack.includes('aguacate')
    )
  }
  if (item === 'viandas') {
    return (
      haystack.includes('vianda') ||
      haystack.includes('platano') ||
      haystack.includes('yautia') ||
      haystack.includes('yuca') ||
      hasWord(haystack, 'name')
    )
  }
  if (item === 'huevos') return haystack.includes('huevo')
  if (item === 'miel') return haystack.includes('miel')
  if (item === 'queso') return haystack.includes('queso')
  return (
    haystack.includes('vegetal') ||
    haystack.includes('recao') ||
    haystack.includes('cilantr') ||
    haystack.includes('lechuga') ||
    haystack.includes('hortaliza')
  )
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
