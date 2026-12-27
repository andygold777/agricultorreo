import type { Farm, FarmTagId, HarvestId, ProductChipId, ShoppingItem } from '../types'
import { fold } from './text'

export const PRODUCT_CHIPS: {
  id: ProductChipId
  label: string
  emoji: string
  keys: string[]
}[] = [
  { id: 'cafe', label: 'Café', emoji: '☕', keys: ['cafe'] },
  { id: 'cacao', label: 'Cacao', emoji: '🍫', keys: ['cacao', 'chocolate'] },
  {
    id: 'vegetales',
    label: 'Vegetales',
    emoji: '🥬',
    keys: ['vegetal', 'lechuga', 'tomate', 'hortaliza', 'aji', 'pimiento', 'rabano', 'kale', 'recao', 'cilantr'],
  },
  {
    id: 'frutas',
    label: 'Frutas',
    emoji: '🍍',
    keys: ['fruta', 'pina', 'china', 'papaya', 'mango', 'guineo', 'parcha', 'limon', 'aguacate', 'toronja'],
  },
  { id: 'quesos', label: 'Quesos', emoji: '🧀', keys: ['queso', 'yogurt', 'lacteo', 'leche'] },
  { id: 'miel', label: 'Miel', emoji: '🍯', keys: ['miel', 'abeja'] },
  { id: 'huevos', label: 'Huevos', emoji: '🥚', keys: ['huevo'] },
  { id: 'hidroponico', label: 'Hidropónico', emoji: '💧', keys: ['hidrop'] },
  {
    id: 'viandas',
    label: 'Viandas',
    emoji: '🍌',
    keys: ['vianda', 'name', 'yautia', 'malanga', 'yuca', 'platano'],
  },
  {
    id: 'cajas',
    label: 'Cajas Agrícolas',
    emoji: '📦',
    keys: ['caja', 'canasta', 'delivery'],
  },
  {
    id: 'animales',
    label: 'Animales',
    emoji: '🐐',
    keys: ['animal', 'cabra', 'vaca', 'vaquer', 'granja', 'becerr'],
  },
]

export const HARVESTS: {
  id: HarvestId
  label: string
  emoji: string
  blurb: string
  keys: string[]
  words?: string[]
}[] = [
  {
    id: 'pana',
    label: 'Pana',
    emoji: '🟢',
    blurb: 'El panapén de la isla',
    keys: ['entrepanas', 'panapen'],
    words: ['pana'],
  },
  {
    id: 'cafe-altura',
    label: 'Café de Altura',
    emoji: '☕',
    blurb: 'De la cordillera a tu greca',
    keys: ['cafe'],
  },
  {
    id: 'cacao-boricua',
    label: 'Cacao Boricua',
    emoji: '🍫',
    blurb: 'Chocolate de nuestra tierra',
    keys: ['cacao', 'chocolate'],
  },
  {
    id: 'quesos-artesanales',
    label: 'Quesos Artesanales',
    emoji: '🧀',
    blurb: 'Frescos, de cabra o de vaquería',
    keys: ['queso'],
  },
  {
    id: 'miel-cruda',
    label: 'Miel Cruda',
    emoji: '🍯',
    blurb: 'Directo de la colmena',
    keys: ['miel'],
  },
  {
    id: 'frutas-tropicales',
    label: 'Piña y Frutas Tropicales',
    emoji: '🍍',
    blurb: 'Dulces, jugosas y de aquí',
    keys: ['fruta', 'pina', 'china', 'papaya', 'mango', 'guineo', 'parcha', 'limon', 'aguacate', 'toronja'],
  },
  {
    id: 'vegetales-organicos',
    label: 'Vegetales Orgánicos',
    emoji: '🥬',
    blurb: 'Hojas, recao y cosecha fresca',
    keys: ['vegetal', 'lechuga', 'tomate', 'hortaliza', 'recao', 'cilantr'],
  },
  {
    id: 'huevos-lacteos',
    label: 'Huevos y Lácteos',
    emoji: '🥚',
    blurb: 'De la finca a la nevera',
    keys: ['huevo', 'lacteo', 'leche', 'yogurt', 'queso'],
  },
  {
    id: 'cajas-agricolas',
    label: 'Cajas Agrícolas',
    emoji: '📦',
    blurb: 'Para llevar la cosecha a casa',
    keys: ['caja', 'canasta', 'delivery'],
  },
]

export const FARM_TAGS: {
  id: FarmTagId
  label: string
  emoji: string
}[] = [
  { id: 'organico', label: 'Orgánico / Agroecológico', emoji: '🌿' },
  { id: 'hidroponico', label: 'Hidropónico', emoji: '💧' },
  { id: 'cajas', label: 'Cajas / Delivery', emoji: '📦' },
  { id: 'tours', label: 'Tours y Visitas', emoji: '🥾' },
  { id: 'ninos', label: 'Apto para Niños', emoji: '🧒' },
]

export function farmHaystack(farm: Farm): string {
  return fold(
    [
      farm.name,
      farm.farmerName ?? '',
      farm.municipality,
      farm.region,
      farm.description,
      farm.whatToBuy,
      farm.whatToDo,
      farm.reservationNote ?? '',
      farm.specialties.join(' '),
      farm.overnightStay ? 'estadia nocturna quedarse a dormir overnight stay hospedaje' : '',
      farm.lodgingType ?? '',
      farm.lodgingDescription ?? '',
      farm.lodgingDescriptionEn ?? '',
    ].join(' '),
  )
}

function hasWord(haystack: string, word: string): boolean {
  return new RegExp(`(?:^|[^a-z0-9])${word}(?:$|[^a-z0-9])`).test(haystack)
}

function matchesKeys(haystack: string, keys: string[], words: string[] = []): boolean {
  return keys.some((key) => haystack.includes(key)) || words.some((word) => hasWord(haystack, word))
}

export function farmMatchesProduct(farm: Farm, product: ProductChipId | null): boolean {
  if (!product) return true
  const chip = PRODUCT_CHIPS.find((item) => item.id === product)
  if (!chip) return true
  return matchesKeys(farmHaystack(farm), chip.keys)
}

export function farmMatchesHarvest(farm: Farm, harvest: HarvestId | null): boolean {
  if (!harvest) return true
  const item = HARVESTS.find((entry) => entry.id === harvest)
  if (!item) return true
  const haystack = farmHaystack(farm)
  if (harvest === 'vegetales-organicos') {
    const vegetables = matchesKeys(haystack, item.keys)
    const organic = matchesKeys(haystack, ['organico', 'agroecolog'])
    return vegetables && organic
  }
  return matchesKeys(haystack, item.keys, item.words)
}

export function farmMatchesTag(farm: Farm, tag: FarmTagId | null): boolean {
  if (!tag) return true
  const haystack = farmHaystack(farm)
  if (tag === 'organico') {
    return matchesKeys(haystack, ['organico', 'agroecolog', 'sostenible'])
  }
  if (tag === 'hidroponico') return haystack.includes('hidrop')
  if (tag === 'cajas') return matchesKeys(haystack, ['caja', 'canasta', 'delivery', 'entrega'])
  if (tag === 'tours') {
    return (
      farm.category === 'entretenimiento' ||
      farm.category === 'ambos' ||
      matchesKeys(haystack, ['tour', 'visita', 'agroturismo'])
    )
  }
  return (
    matchesKeys(haystack, ['nino', 'familiar', 'animal', 'cabra', 'granja', 'juego']) ||
    farm.specialties.some((item) => fold(item).includes('familiar') || fold(item).includes('animal'))
  )
}

export function farmBadges(farm: Farm): string[] {
  const haystack = farmHaystack(farm)
  const badges: string[] = []
  if (farmMatchesTag(farm, 'tours')) badges.push('Tours y Visitas')
  if (farm.category === 'comprar' || farm.category === 'ambos') badges.push('Compra Directa')
  if (farmMatchesTag(farm, 'cajas')) badges.push('Cajas / Delivery')
  if (farmMatchesTag(farm, 'organico')) badges.push('Orgánico / Agroecológico')
  if (farmMatchesTag(farm, 'hidroponico')) badges.push('Hidropónico')
  if (farmMatchesTag(farm, 'ninos')) badges.push('Apto para Niños')
  if (farm.farmSize === 'pequena' || haystack.includes('familiar')) badges.push('Finca Familiar')
  return badges
}

const NON_BUYABLE = [
  'brunch',
  'taller',
  'tienda',
  'farm-to-table',
  'tour',
  'visita',
  'agroecolog',
  'cafeteria',
  'degust',
  'recorrido',
  'entreten',
  'animal',
  'familiar',
  'granja',
  'montana',
  'gastronom',
  'agroturismo',
  'aventura',
  'educativo',
  'historia',
  'sostenible',
  'picnic',
  'vaquer',
  'hidrop',
  'coffee shop',
  'nino',
  'cosecha',
]

function isBuyableLabel(label: string): boolean {
  const key = fold(label)
  return Boolean(key) && !NON_BUYABLE.some((item) => key.includes(item))
}

function buyableShoppingLabels(farm: Farm): string[] {
  const labels: string[] = []
  const seen = new Set<string>()
  const push = (label: string) => {
    const clean = label.trim()
    const key = fold(clean)
    if (!isBuyableLabel(clean) || seen.has(key)) return
    seen.add(key)
    labels.push(clean)
  }
  farm.specialties.forEach(push)
  if (labels.length < 2) {
    farm.whatToBuy.split(/,| y /).forEach(push)
  }
  return labels.slice(0, 3)
}

export function suggestedShoppingItems(farms: Farm[]): ShoppingItem[] {
  return farms.flatMap((farm) =>
    buyableShoppingLabels(farm).map((label) => ({
      id: `${farm.id}:${fold(label)}`,
      label,
      farmId: farm.id,
      farmName: farm.name,
      checked: false,
    })),
  )
}

export function mergeShoppingList(farms: Farm[], saved: ShoppingItem[]): ShoppingItem[] {
  const savedById = new Map(saved.map((item) => [item.id, item]))
  const suggestions = suggestedShoppingItems(farms).map((item) => ({
    ...item,
    checked: Boolean(savedById.get(item.id)?.checked),
  }))
  const custom = saved.filter((item) => item.custom)
  return [...suggestions, ...custom]
}

export function shoppingItemLabel(item: ShoppingItem): string {
  return item.farmName ? `${item.label} — ${item.farmName}` : item.label
}
