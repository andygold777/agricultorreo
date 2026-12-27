import type { Farm, FarmersMarket, Lang } from '../types'
import { farmHaystack } from './products'
import { fold } from './text'

export type ProduceId =
  | 'cebollas'
  | 'pimientos'
  | 'tomates'
  | 'aguacates'
  | 'platanos'
  | 'huevos'
  | 'miel'
  | 'cafe'
  | 'quesos'
  | 'recao'
  | 'ajies'
  | 'lechuga'
  | 'calabaza'
  | 'viandas'
  | 'limones'
  | 'chinas'
  | 'mangos'
  | 'pinas'
  | 'guineos'
  | 'pescado'

export interface ProduceConcept {
  id: ProduceId
  labelEs: string
  labelEn: string
  aliases: string[]
  matchKeys: string[]
}

export interface ProduceQuery {
  raw: string
  concepts: ProduceId[]
  leftover: string[]
  mentionsPeppers: boolean
}

export interface ProduceMatch {
  matchedIds: ProduceId[]
  matchedProducts: string[]
  matchCount: number
  requestedCount: number
}

const STOPWORDS = new Set([
  'y',
  'e',
  'o',
  'de',
  'del',
  'los',
  'las',
  'un',
  'una',
  'con',
  'para',
  'comprar',
  'buscar',
  'colores',
  'color',
  'and',
  'or',
  'of',
  'with',
  'buy',
  'colors',
  'quiero',
  'the',
  'a',
  'en',
  'in',
])

const PEPPER_COLORS = new Set([
  'amarillo',
  'amarillos',
  'verde',
  'verdes',
  'rojo',
  'rojos',
  'yellow',
  'green',
  'red',
])

export const PRODUCE_CONCEPTS: ProduceConcept[] = [
  {
    id: 'pimientos',
    labelEs: 'Pimientos / Bell peppers',
    labelEn: 'Bell peppers / Pimientos',
    aliases: [
      'pimientos de colores',
      'pimiento de colores',
      'pimientos morrones',
      'pimiento morron',
      'bell peppers',
      'bell pepper',
      'pimientos',
      'pimiento',
      'morrones',
      'morron',
    ],
    matchKeys: ['pimiento', 'morron', 'bell pepper'],
  },
  {
    id: 'cebollas',
    labelEs: 'Cebollas',
    labelEn: 'Onions',
    aliases: ['cebollas', 'cebolla', 'onions', 'onion'],
    matchKeys: ['cebolla', 'onion'],
  },
  {
    id: 'tomates',
    labelEs: 'Tomates',
    labelEn: 'Tomatoes',
    aliases: ['tomates', 'tomate', 'tomatoes', 'tomato'],
    matchKeys: ['tomate', 'tomato'],
  },
  {
    id: 'aguacates',
    labelEs: 'Aguacates',
    labelEn: 'Avocados',
    aliases: ['aguacates', 'aguacate', 'avocados', 'avocado'],
    matchKeys: ['aguacate', 'avocado'],
  },
  {
    id: 'platanos',
    labelEs: 'Plátanos',
    labelEn: 'Plantains',
    aliases: ['platanos', 'platano', 'plantains', 'plantain'],
    matchKeys: ['platano', 'plantain'],
  },
  {
    id: 'huevos',
    labelEs: 'Huevos',
    labelEn: 'Eggs',
    aliases: ['huevos', 'huevo', 'eggs', 'egg'],
    matchKeys: ['huevo', 'egg'],
  },
  {
    id: 'miel',
    labelEs: 'Miel',
    labelEn: 'Honey',
    aliases: ['miel', 'honey'],
    matchKeys: ['miel', 'honey'],
  },
  {
    id: 'cafe',
    labelEs: 'Café',
    labelEn: 'Coffee',
    aliases: ['cafe', 'coffee'],
    matchKeys: ['cafe', 'coffee'],
  },
  {
    id: 'quesos',
    labelEs: 'Quesos',
    labelEn: 'Cheese',
    aliases: ['quesos', 'queso', 'cheese'],
    matchKeys: ['queso', 'cheese'],
  },
  {
    id: 'recao',
    labelEs: 'Recao',
    labelEn: 'Recao',
    aliases: ['cilantrillo', 'cilantro', 'recao'],
    matchKeys: ['recao', 'cilantro', 'cilantrillo'],
  },
  {
    id: 'ajies',
    labelEs: 'Ajíes',
    labelEn: 'Sweet peppers',
    aliases: ['sweet peppers', 'sweet pepper', 'ajies', 'aji'],
    matchKeys: ['aji', 'sweet pepper'],
  },
  {
    id: 'lechuga',
    labelEs: 'Lechuga',
    labelEn: 'Lettuce',
    aliases: ['lechugas', 'lechuga', 'lettuce'],
    matchKeys: ['lechuga', 'lettuce'],
  },
  {
    id: 'calabaza',
    labelEs: 'Calabaza',
    labelEn: 'Squash',
    aliases: ['calabazas', 'calabaza', 'squash'],
    matchKeys: ['calabaza', 'squash', 'calabacin'],
  },
  {
    id: 'viandas',
    labelEs: 'Viandas',
    labelEn: 'Viandas',
    aliases: ['viandas', 'vianda', 'yautias', 'yautia', 'malangas', 'malanga', 'batatas', 'batata', 'yucas', 'yuca', 'name'],
    matchKeys: ['vianda', 'yautia', 'malanga', 'batata', 'yuca', 'name'],
  },
  {
    id: 'limones',
    labelEs: 'Limones',
    labelEn: 'Limes',
    aliases: ['limones', 'limon', 'limes', 'lime'],
    matchKeys: ['limon', 'lime'],
  },
  {
    id: 'chinas',
    labelEs: 'Chinas',
    labelEn: 'Oranges',
    aliases: ['chinas', 'china', 'naranjas', 'naranja', 'oranges', 'orange'],
    matchKeys: ['china', 'naranja', 'orange'],
  },
  {
    id: 'mangos',
    labelEs: 'Mangos',
    labelEn: 'Mangos',
    aliases: ['mangos', 'mango'],
    matchKeys: ['mango'],
  },
  {
    id: 'pinas',
    labelEs: 'Piñas',
    labelEn: 'Pineapple',
    aliases: ['pinas', 'pina', 'pineapples', 'pineapple'],
    matchKeys: ['pina', 'pineapple'],
  },
  {
    id: 'guineos',
    labelEs: 'Guineos',
    labelEn: 'Bananas',
    aliases: ['guineos', 'guineo', 'bananas', 'banana'],
    matchKeys: ['guineo', 'banana'],
  },
  {
    id: 'pescado',
    labelEs: 'Pescado y mariscos',
    labelEn: 'Fish and seafood',
    aliases: [
      'pescaderias',
      'pescaderia',
      'mariscos',
      'langosta',
      'pescado',
      'chillo',
      'mahi',
      'seafood',
      'fish',
    ],
    matchKeys: ['pescado', 'pescaderia', 'marisco', 'langosta', 'chillo', 'mahi', 'fish', 'seafood'],
  },
]

export const QUICK_BUY_PRODUCE: ProduceId[] = [
  'cebollas',
  'pimientos',
  'tomates',
  'aguacates',
  'huevos',
  'platanos',
  'cafe',
]

const CONCEPT_BY_ID = new Map(PRODUCE_CONCEPTS.map((concept) => [concept.id, concept]))

const ALIAS_INDEX = PRODUCE_CONCEPTS.flatMap((concept) =>
  concept.aliases.map((alias) => ({ id: concept.id, alias: fold(alias) })),
).sort((a, b) => b.alias.length - a.alias.length)

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function aliasPattern(alias: string): RegExp {
  return new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(alias)}(?=$|[^a-z0-9])`, 'g')
}

export function produceLabel(id: ProduceId, lang: Lang): string {
  const concept = CONCEPT_BY_ID.get(id)
  if (!concept) return id
  return lang === 'en' ? concept.labelEn : concept.labelEs
}

export function analyzeProduceQuery(query: string): ProduceQuery {
  const raw = query.trim()
  let rest = ` ${fold(raw)} `
  const concepts: ProduceId[] = []

  for (const item of ALIAS_INDEX) {
    const pattern = aliasPattern(item.alias)
    if (!pattern.test(rest)) continue
    if (!concepts.includes(item.id)) concepts.push(item.id)
    rest = rest.replace(aliasPattern(item.alias), ' ')
  }

  const mentionsPeppers = concepts.includes('pimientos')
  const leftover = rest
    .split(/[^a-z0-9]+/)
    .map((token) => token.trim())
    .filter((token) => token && !STOPWORDS.has(token) && !(mentionsPeppers && PEPPER_COLORS.has(token)))

  return { raw, concepts, leftover, mentionsPeppers }
}

function haystackHasConcept(haystack: string, id: ProduceId): boolean {
  const concept = CONCEPT_BY_ID.get(id)
  if (!concept) return false
  return concept.matchKeys.some((key) => {
    const folded = fold(key)
    if (folded.includes(' ')) return haystack.includes(folded)
    return haystack.includes(folded)
  })
}

export function matchProduceHaystack(haystack: string, query: ProduceQuery, lang: Lang = 'es'): ProduceMatch {
  const matchedIds = query.concepts.filter((id) => haystackHasConcept(haystack, id))
  return {
    matchedIds,
    matchedProducts: matchedIds.map((id) => produceLabel(id, lang)),
    matchCount: matchedIds.length,
    requestedCount: query.concepts.length,
  }
}

export function leftoverMatches(haystack: string, leftover: string[]): boolean {
  return leftover.every((token) => haystack.includes(token))
}

export function farmProduceHaystack(farm: Farm): string {
  return farmHaystack(farm)
}

export function marketProduceHaystack(market: FarmersMarket): string {
  return fold(
    [
      market.name,
      market.nameEn,
      market.municipality,
      market.region,
      market.products.join(' '),
      market.productsEn.join(' '),
      market.farmersNote,
      market.farmersNoteEn,
    ].join(' '),
  )
}

export function matchFarmProduce(farm: Farm, query: string, lang: Lang = 'es'): ProduceMatch & { matches: boolean } {
  const analyzed = analyzeProduceQuery(query)
  const haystack = farmProduceHaystack(farm)
  const match = matchProduceHaystack(haystack, analyzed, lang)
  if (analyzed.concepts.length === 0) {
    const needle = fold(query)
    return { ...match, matches: !needle || haystack.includes(needle) }
  }
  const matches = match.matchCount > 0 && leftoverMatches(haystack, analyzed.leftover)
  return { ...match, matches }
}

export function matchMarketProduce(
  market: FarmersMarket,
  query: string,
  lang: Lang = 'es',
): ProduceMatch & { matches: boolean } {
  const analyzed = analyzeProduceQuery(query)
  const haystack = marketProduceHaystack(market)
  const match = matchProduceHaystack(haystack, analyzed, lang)
  if (analyzed.concepts.length === 0) {
    const needle = fold(query)
    if (!needle) return { ...match, matches: true }
    const tokens = needle.split(/\s+/).filter(Boolean)
    return { ...match, matches: tokens.every((token) => haystack.includes(token)) }
  }
  const matches = match.matchCount > 0 && leftoverMatches(haystack, analyzed.leftover)
  return { ...match, matches }
}

export function compareProduceMatches(a: ProduceMatch, b: ProduceMatch): number {
  if (a.matchCount !== b.matchCount) return b.matchCount - a.matchCount
  const aAll = a.requestedCount > 0 && a.matchCount === a.requestedCount
  const bAll = b.requestedCount > 0 && b.matchCount === b.requestedCount
  if (aAll !== bAll) return aAll ? -1 : 1
  return 0
}

export function produceSearchPhrase(concepts: ProduceId[], lang: Lang): string {
  const labels = concepts.map((id) => produceLabel(id, lang).toLowerCase())
  if (labels.length === 0) return ''
  if (labels.length === 1) return labels[0]
  const last = labels[labels.length - 1]
  return `${labels.slice(0, -1).join(', ')} ${lang === 'en' ? 'and' : 'y'} ${last}`
}

export function produceWhatsAppMessage(concepts: ProduceId[], lang: Lang): string {
  const items = produceSearchPhrase(concepts, lang)
  if (lang === 'en') {
    return items
      ? `Hi, I saw your farm on Agricultorreo. Do you have ${items} available today?`
      : 'Hi, I saw your farm on Agricultorreo. What do you have available today?'
  }
  return items
    ? `Hola, vi su finca en Agricultorreo. ¿Tienen ${items} disponibles hoy?`
    : 'Hola, vi su finca en Agricultorreo. ¿Qué tienen disponible hoy?'
}

export function suggestProduce(query: string, lang: Lang): ProduceConcept[] {
  const needle = fold(query)
  const pool = needle
    ? PRODUCE_CONCEPTS.filter((concept) => {
        const label = fold(lang === 'en' ? concept.labelEn : concept.labelEs)
        return label.includes(needle) || concept.aliases.some((alias) => fold(alias).includes(needle) || needle.includes(fold(alias)))
      })
    : QUICK_BUY_PRODUCE.map((id) => CONCEPT_BY_ID.get(id)).filter((concept): concept is ProduceConcept => Boolean(concept))
  return pool.slice(0, 8)
}

export function queryHasProduce(query: string): boolean {
  return analyzeProduceQuery(query).concepts.length > 0
}
