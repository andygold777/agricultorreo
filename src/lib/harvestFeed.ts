import type { HarvestUpdate } from '../types'

const HARVEST_KEY = 'agricultorreo-harvest-updates'

export const SAMPLE_HARVEST_UPDATES: HarvestUpdate[] = [
  {
    id: 'ejemplo-guacabo',
    farmId: 'frutos-del-guacabo',
    farmName: 'Frutos del Guacabo',
    municipality: 'Manatí',
    message:
      'Ejemplo de anuncio: esta finca suele ofrecer vegetales orgánicos, queso de cabra y productos de su tienda agrícola. Confirma lo fresco de hoy directo con ellos.',
    messageEn:
      'Sample post: this farm usually offers organic vegetables, goat cheese, and farm-store goods. Confirm today’s harvest directly with the farm.',
    deal: '',
    whatsapp: '17878844216',
    example: true,
    createdAt: '2026-12-25T12:00:00.000Z',
  },
  {
    id: 'ejemplo-san-pedro',
    farmId: 'hacienda-san-pedro',
    farmName: 'Hacienda San Pedro',
    municipality: 'Jayuya',
    message:
      'Ejemplo de anuncio: hacienda cafetalera con café de especialidad, coffee shop y caminatas por el cafetal. Llama para confirmar tour y disponibilidad.',
    messageEn:
      'Sample post: a coffee estate with specialty coffee, a coffee shop, and walks through the coffee fields. Call to confirm tours and availability.',
    deal: '',
    whatsapp: '17873600019',
    example: true,
    createdAt: '2026-12-25T12:05:00.000Z',
  },
  {
    id: 'ejemplo-vaca-negra',
    farmId: 'quesos-vaca-negra',
    farmName: 'Quesos Vaca Negra',
    municipality: 'Hatillo',
    message:
      'Ejemplo de anuncio: quesos artesanales, yogurt y brunch en la capital lechera. Pregunta directo qué hay fresco hoy.',
    messageEn:
      'Sample post: artisan cheeses, yogurt, and brunch in Puerto Rico’s dairy capital. Ask the farm what is fresh today.',
    deal: '',
    whatsapp: '',
    example: true,
    createdAt: '2026-12-25T12:10:00.000Z',
  },
]

export function loadLocalHarvestUpdates(): HarvestUpdate[] {
  try {
    const raw = localStorage.getItem(HARVEST_KEY)
    if (!raw) return [...SAMPLE_HARVEST_UPDATES]
    const parsed = JSON.parse(raw) as HarvestUpdate[]
    if (!Array.isArray(parsed) || parsed.length === 0) return [...SAMPLE_HARVEST_UPDATES]
    return parsed.filter((item) => item && typeof item.id === 'string' && typeof item.message === 'string')
  } catch {
    return [...SAMPLE_HARVEST_UPDATES]
  }
}

export function saveLocalHarvestUpdates(updates: HarvestUpdate[]): void {
  localStorage.setItem(HARVEST_KEY, JSON.stringify(updates))
}

export function harvestMessage(update: HarvestUpdate, lang: 'es' | 'en'): string {
  if (lang === 'en' && update.messageEn) return update.messageEn
  return update.message
}

export function harvestWhatsappHref(value?: string): string | null {
  const digits = String(value ?? '').replace(/\D/g, '')
  if (digits.length === 10) return `https://wa.me/1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `https://wa.me/${digits}`
  return null
}
