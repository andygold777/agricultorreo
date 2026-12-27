import raw from './pescaderias.json'
import type { Farm, FarmRegion, Pescaderia } from '../types'
import { fold } from '../lib/text'

export const PESCADERIA_LIST: Pescaderia[] = raw as Pescaderia[]

export function pescaderiaById(id: string): Pescaderia | undefined {
  return PESCADERIA_LIST.find((item) => item.id === id)
}

export function pescaderiaRouteId(id: string): string {
  return `pes:${id}`
}

export function parsePescaderiaRouteId(routeId: string): string | null {
  return routeId.startsWith('pes:') ? routeId.slice(4) : null
}

export function isPescaderiaRouteStop(id: string): boolean {
  return id.startsWith('pes:')
}

export function pescaderiaAsRouteStop(item: Pescaderia): Farm {
  return {
    id: pescaderiaRouteId(item.id),
    name: item.name,
    municipality: item.municipality,
    region: item.region as FarmRegion,
    category: 'comprar',
    farmSize: 'mediana',
    specialties: item.products,
    description: item.highlights,
    whatToBuy: item.products.join(', '),
    whatToDo: item.scheduleText,
    address: item.address,
    googleMapsQuery: `${item.name}, ${item.address}`,
    lat: item.lat,
    lng: item.lng,
    phone: item.phone,
    website: item.website || undefined,
    social: item.instagram || undefined,
    hours: item.scheduleText,
    source: item.sourceUrl,
    activities: ['farm-stand'],
  }
}

export function pescaderiaHaystack(item: Pescaderia): string {
  return fold(
    [
      item.name,
      item.municipality,
      item.region,
      item.address,
      item.highlights,
      item.highlightsEn,
      item.products.join(' '),
      'pescaderia pescadería fish market pesca',
    ].join(' '),
  )
}

export const PESCADERIA_WHATSAPP =
  'Saludos, los vi en Agricultorreo. ¿Qué pesca fresca tienen hoy para pasar a recoger? Pago por ATH Móvil.'
