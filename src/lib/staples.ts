import type { Farm } from '../types'
import { farmHaystack } from './products'

const STAPLE_KEYS = [
  'huevo',
  'cafe',
  'platano',
  'vianda',
  'name',
  'yautia',
  'yuca',
  'fruta',
  'china',
  'aguacate',
  'vegetal',
  'recao',
  'cilantr',
  'lechuga',
  'miel',
  'queso',
  'cacao',
  'cosecha',
  'hortaliza',
]

export function farmSellsWeeklyStaples(farm: Farm): boolean {
  const haystack = farmHaystack(farm)
  return STAPLE_KEYS.some((key) => haystack.includes(key))
}

export function farmStapleTags(farm: Farm, lang: 'es' | 'en'): string[] {
  if (!farmSellsWeeklyStaples(farm)) return []
  const haystack = farmHaystack(farm)
  const tags: string[] = []
  const add = (match: boolean, es: string, en: string) => {
    if (match) tags.push(lang === 'en' ? en : es)
  }
  add(haystack.includes('huevo'), 'Huevos', 'Eggs')
  add(haystack.includes('cafe'), 'Café', 'Coffee')
  add(haystack.includes('platano') || haystack.includes('vianda'), 'Viandas', 'Viandas')
  add(haystack.includes('miel'), 'Miel', 'Honey')
  add(haystack.includes('queso'), 'Queso', 'Cheese')
  add(haystack.includes('cacao'), 'Cacao', 'Cacao')
  add(
    haystack.includes('vegetal') || haystack.includes('recao') || haystack.includes('lechuga'),
    'Vegetales',
    'Greens',
  )
  if (tags.length === 0) tags.push(lang === 'en' ? 'Direct staples' : 'Compra directa')
  return tags.slice(0, 3)
}
