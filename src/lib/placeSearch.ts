import type { Farm, FarmRegion, FarmersMarket, Lang, Pescaderia } from '../types'
import { FARMERS_MARKETS } from '../data/markets'
import { PESCADERIA_LIST, pescaderiaHaystack } from '../data/pescaderias'
import { farmHaystack } from './products'
import { analyzeProduceQuery, matchFarmProduce, matchMarketProduce, queryHasProduce } from './produceSearch'
import { haversineKm } from './geo'
import { findPueblo, PR_PUEBLOS, type Pueblo } from './pueblos'
import { fold } from './text'

export const NEARBY_KM = 25

export type SearchIntent = 'cafe' | 'pescaderia' | 'dormir' | 'mercado' | null

export interface LocationFocus {
  kind: 'pueblo' | 'region'
  name: string
  lat: number
  lng: number
  region?: FarmRegion
  municipality?: string
}

export interface ParsedExploreQuery {
  raw: string
  keyword: string
  intent: SearchIntent
  place: LocationFocus | null
}

export interface PlaceSuggestion {
  kind: 'pueblo' | 'region'
  id: string
  name: string
  regionLabel: string
  focus: LocationFocus
}

export interface CatalogSuggestion {
  kind: 'farm' | 'market' | 'pescaderia'
  id: string
  name: string
  municipality: string
}

const REGION_ALIASES: Record<string, FarmRegion> = {
  oeste: 'Oeste',
  west: 'Oeste',
  este: 'Este',
  east: 'Este',
  norte: 'Norte',
  north: 'Norte',
  sur: 'Sur',
  south: 'Sur',
  centro: 'Centro',
  central: 'Centro',
  metro: 'Metro',
  montana: 'Centro',
  mountain: 'Centro',
}

const INTENT_PATTERNS: { intent: Exclude<SearchIntent, null>; keys: string[] }[] = [
  { intent: 'pescaderia', keys: ['pescaderia', 'pescaderias', 'fish market', 'fish markets', 'pesca', 'villa pesquera'] },
  { intent: 'dormir', keys: ['dormir', 'quedarse', 'estadia', 'hospedaje', 'overnight', 'stay', 'lodging', 'glamping'] },
  { intent: 'mercado', keys: ['mercado', 'mercados', 'farmers market', 'farmers markets'] },
  { intent: 'cafe', keys: ['cafe', 'coffee', 'cacao'] },
]

function regionCenter(region: FarmRegion): { lat: number; lng: number } {
  const towns = PR_PUEBLOS.filter((pueblo) => pueblo.region === region)
  const lat = towns.reduce((sum, town) => sum + town.lat, 0) / towns.length
  const lng = towns.reduce((sum, town) => sum + town.lng, 0) / towns.length
  return { lat, lng }
}

export function puebloFocus(pueblo: Pueblo): LocationFocus {
  return {
    kind: 'pueblo',
    name: pueblo.name,
    lat: pueblo.lat,
    lng: pueblo.lng,
    region: pueblo.region,
    municipality: pueblo.name,
  }
}

export function regionFocus(name: string, region: FarmRegion): LocationFocus {
  const center = regionCenter(region)
  return {
    kind: 'region',
    name,
    lat: center.lat,
    lng: center.lng,
    region,
  }
}

function stripIntent(folded: string): { text: string; intent: SearchIntent } {
  let text = folded
  let intent: SearchIntent = null
  for (const item of INTENT_PATTERNS) {
    for (const key of item.keys) {
      if (text.includes(key)) {
        intent = item.intent
        text = text.replaceAll(key, ' ')
      }
    }
  }
  return { text: text.replace(/\s+/g, ' ').trim(), intent }
}

function findRegion(text: string): LocationFocus | null {
  const folded = fold(text)
  for (const [alias, region] of Object.entries(REGION_ALIASES)) {
    if (folded === alias || folded === `region ${alias}` || folded === `la ${alias}`) {
      const label = alias === 'montana' || alias === 'mountain' ? 'Montaña' : region
      return regionFocus(label, region)
    }
  }
  return null
}

function findPlaceInText(text: string): { place: LocationFocus; rest: string } | null {
  const folded = fold(text)
  if (!folded) return null

  const region = findRegion(folded)
  if (region) return { place: region, rest: '' }

  const exact = findPueblo(folded)
  if (exact) return { place: puebloFocus(exact), rest: '' }

  const ranked = [...PR_PUEBLOS].sort((a, b) => fold(b.name).length - fold(a.name).length)
  for (const pueblo of ranked) {
    const name = fold(pueblo.name)
    const patterns = [
      new RegExp(`(?:^|\\s)(?:cerca de|cerca|near|en|in|around)\\s+${name}(?:\\s|$)`),
      new RegExp(`(?:^|\\s)${name}(?:\\s|$)`),
    ]
    if (patterns.some((pattern) => pattern.test(folded))) {
      const rest = folded
        .replace(new RegExp(`(?:cerca de|cerca|near|en|in|around)\\s+${name}`), ' ')
        .replace(new RegExp(`(?:^|\\s)${name}(?:\\s|$)`), ' ')
        .replace(/\s+/g, ' ')
        .trim()
      return { place: puebloFocus(pueblo), rest }
    }
  }

  for (const [alias, regionName] of Object.entries(REGION_ALIASES)) {
    const pattern = new RegExp(`(?:^|\\s)(?:cerca de|cerca|near|en|in|around)?\\s*${alias}(?:\\s|$)`)
    if (pattern.test(folded)) {
      const label = alias === 'montana' || alias === 'mountain' ? 'Montaña' : regionName
      const rest = folded.replace(pattern, ' ').replace(/\s+/g, ' ').trim()
      return { place: regionFocus(label, regionName), rest }
    }
  }

  return null
}

export function parseExploreQuery(query: string): ParsedExploreQuery {
  const raw = query.trim()
  const folded = fold(raw)
  if (!folded) return { raw, keyword: '', intent: null, place: null }

  const { text, intent } = stripIntent(folded)
  const located = findPlaceInText(text || folded)
  if (located) {
    return {
      raw,
      keyword: located.rest,
      intent,
      place: located.place,
    }
  }

  return { raw, keyword: text || folded, intent, place: null }
}

export function resolveLocationQuery(query: string): LocationFocus | null {
  return parseExploreQuery(query).place
}

function matchesNeedle(haystack: string, needle: string): boolean {
  if (!needle) return true
  return needle.split(/\s+/).every((part) => haystack.includes(part))
}

export function autocompleteExplore(
  query: string,
  farms: Farm[],
  lang: Lang,
): { places: PlaceSuggestion[]; catalog: CatalogSuggestion[] } {
  const needle = fold(query)
  if (needle.length < 1) return { places: [], catalog: [] }

  const places: PlaceSuggestion[] = []
  for (const pueblo of PR_PUEBLOS) {
    if (fold(pueblo.name).includes(needle) || needle.includes(fold(pueblo.name))) {
      places.push({
        kind: 'pueblo',
        id: `pueblo:${pueblo.name}`,
        name: pueblo.name,
        regionLabel: pueblo.region,
        focus: puebloFocus(pueblo),
      })
    }
  }
  for (const [alias, region] of Object.entries(REGION_ALIASES)) {
    if (alias.startsWith(needle) || needle.includes(alias)) {
      const label = alias === 'montana' || alias === 'mountain' ? 'Montaña' : region
      if (!places.some((item) => item.kind === 'region' && item.name === label)) {
        places.push({
          kind: 'region',
          id: `region:${label}`,
          name: label,
          regionLabel: region,
          focus: regionFocus(label, region),
        })
      }
    }
  }

  const catalog: CatalogSuggestion[] = []
  for (const farm of farms) {
    const produceHit = queryHasProduce(query) && matchFarmProduce(farm, query, lang).matches
    if (produceHit || matchesNeedle(farmHaystack(farm), needle)) {
      catalog.push({ kind: 'farm', id: farm.id, name: farm.name, municipality: farm.municipality })
    }
  }
  for (const market of FARMERS_MARKETS) {
    const haystack = fold(
      [market.name, market.nameEn, market.municipality, market.products.join(' '), market.productsEn.join(' ')].join(' '),
    )
    const produceHit = queryHasProduce(query) && matchMarketProduce(market, query, lang).matches
    if (produceHit || matchesNeedle(haystack, needle)) {
      catalog.push({
        kind: 'market',
        id: market.id,
        name: lang === 'en' ? market.nameEn : market.name,
        municipality: market.municipality,
      })
    }
  }
  for (const item of PESCADERIA_LIST) {
    if (matchesNeedle(pescaderiaHaystack(item), needle)) {
      catalog.push({ kind: 'pescaderia', id: item.id, name: item.name, municipality: item.municipality })
    }
  }

  return {
    places: places.slice(0, 6),
    catalog: catalog.slice(0, 8),
  }
}

export function inFocusArea(
  point: { lat: number; lng: number; municipality: string; region: FarmRegion },
  focus: LocationFocus,
): boolean {
  if (focus.kind === 'pueblo' && focus.municipality && fold(point.municipality) === fold(focus.municipality)) {
    return true
  }
  if (focus.kind === 'region' && focus.region && point.region === focus.region) return true
  return haversineKm(focus, point) <= NEARBY_KM
}

export function rankByFocus<T extends { lat: number; lng: number; municipality: string; region: FarmRegion }>(
  items: T[],
  focus: LocationFocus,
): T[] {
  return [...items]
    .filter((item) => inFocusArea(item, focus))
    .sort((a, b) => {
      const aLocal =
        focus.kind === 'pueblo'
          ? fold(a.municipality) === fold(focus.municipality ?? '')
          : a.region === focus.region
      const bLocal =
        focus.kind === 'pueblo'
          ? fold(b.municipality) === fold(focus.municipality ?? '')
          : b.region === focus.region
      if (aLocal !== bLocal) return aLocal ? -1 : 1
      return haversineKm(focus, a) - haversineKm(focus, b)
    })
}

export function focusDistanceLabel(
  point: { lat: number; lng: number; municipality: string; region?: FarmRegion },
  focus: LocationFocus,
  lang: Lang,
): string {
  if (focus.kind === 'pueblo' && fold(point.municipality) === fold(focus.municipality ?? focus.name)) {
    return lang === 'en' ? `in ${focus.name}` : `en ${focus.name}`
  }
  if (focus.kind === 'region' && point.region === focus.region) {
    return lang === 'en' ? `in ${focus.name}` : `en ${focus.name}`
  }
  const km = Math.max(1, Math.round(haversineKm(focus, point)))
  return lang === 'en' ? `~${km} km from ${focus.name}` : `~${km} km de ${focus.name}`
}

export function marketMatchesQuery(market: FarmersMarket, query: string): boolean {
  const needle = fold(query)
  if (!needle) return true
  if (queryHasProduce(query) || analyzeProduceQuery(query).leftover.length > 0) {
    return matchMarketProduce(market, query).matches
  }
  const haystack = fold(
    [market.name, market.nameEn, market.municipality, market.products.join(' '), market.productsEn.join(' ')].join(' '),
  )
  return matchesNeedle(haystack, needle)
}

export function pescaderiaMatchesQuery(item: Pescaderia, query: string): boolean {
  return matchesNeedle(pescaderiaHaystack(item), fold(query))
}

export function queryMentionsPescaderia(query: string): boolean {
  const folded = fold(query)
  return (
    INTENT_PATTERNS[0].keys.some((key) => folded.includes(key)) ||
    folded.includes('chillo') ||
    folded.includes('mero') ||
    analyzeProduceQuery(query).concepts.includes('pescado')
  )
}
