import type { CommunityEvent } from '../types'

const EVENTS_KEY = 'agricultorreo-events'

export const SAMPLE_EVENTS: CommunityEvent[] = [
  {
    id: 'ejemplo-evento-cosecha',
    title: 'Día de cosecha en la montaña',
    titleEn: 'Mountain harvest day',
    farmName: 'Hacienda San Pedro',
    farmId: 'hacienda-san-pedro',
    municipality: 'Jayuya',
    whenLabel: 'Fin de semana · confirma horario',
    whenLabelEn: 'Weekend · confirm hours',
    message:
      'Ejemplo de evento: caminata por el cafetal y café de especialidad. Confirma fecha y cupo directo con la finca.',
    messageEn:
      'Sample event: a walk through the coffee fields and specialty coffee. Confirm the date and availability directly with the farm.',
    whatsapp: '17873600019',
    example: true,
    createdAt: '2026-12-25T13:00:00.000Z',
  },
  {
    id: 'ejemplo-evento-mercado',
    title: 'Mesa de quesos y brunch familiar',
    titleEn: 'Cheese table and family brunch',
    farmName: 'Quesos Vaca Negra',
    farmId: 'quesos-vaca-negra',
    municipality: 'Hatillo',
    whenLabel: 'Fin de semana · confirma horario',
    whenLabelEn: 'Weekend · confirm hours',
    message:
      'Ejemplo de evento: degustación de quesos artesanales y brunch en la vaquería. Pregunta directo qué hay este sábado.',
    messageEn:
      'Sample event: artisan cheese tasting and brunch at the dairy. Ask the farm what is happening this Saturday.',
    whatsapp: '',
    example: true,
    createdAt: '2026-12-25T13:10:00.000Z',
  },
]

export function loadLocalEvents(): CommunityEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY)
    if (!raw) return [...SAMPLE_EVENTS]
    const parsed = JSON.parse(raw) as CommunityEvent[]
    if (!Array.isArray(parsed) || parsed.length === 0) return [...SAMPLE_EVENTS]
    return parsed.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string')
  } catch {
    return [...SAMPLE_EVENTS]
  }
}

export function saveLocalEvents(events: CommunityEvent[]): void {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events))
}

export function eventTitle(event: CommunityEvent, lang: 'es' | 'en'): string {
  if (lang === 'en' && event.titleEn) return event.titleEn
  return event.title
}

export function eventMessage(event: CommunityEvent, lang: 'es' | 'en'): string {
  if (lang === 'en' && event.messageEn) return event.messageEn
  return event.message
}

export function eventWhen(event: CommunityEvent, lang: 'es' | 'en'): string {
  if (lang === 'en' && event.whenLabelEn) return event.whenLabelEn
  return event.whenLabel
}
