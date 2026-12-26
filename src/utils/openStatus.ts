import type { Farm, FarmerLiveStatus, Lang } from '../types'

export type OpenKind = 'open' | 'appointment' | 'closed'

export interface OpenStatus {
  kind: OpenKind
  hours: string
}

const DAY_INDEX: Record<string, number> = {
  sun: 0,
  sunday: 0,
  domingo: 0,
  mon: 1,
  monday: 1,
  lunes: 1,
  tue: 2,
  tuesday: 2,
  martes: 2,
  wed: 3,
  wednesday: 3,
  miercoles: 3,
  miércoles: 3,
  thu: 4,
  thursday: 4,
  jueves: 4,
  fri: 5,
  friday: 5,
  viernes: 5,
  sat: 6,
  saturday: 6,
  sabado: 6,
  sábado: 6,
}

function fold(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

function puertoRicoNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Puerto_Rico',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? 'Fri'
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0')
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  const day = DAY_INDEX[weekday.toLowerCase()] ?? now.getDay()
  return { day, minutes: hour * 60 + minute }
}

function parseDays(text: string): number[] | null {
  const value = fold(text)
  if (value.includes('todos los dias') || value.includes('every day')) {
    return [0, 1, 2, 3, 4, 5, 6]
  }
  if (value.includes('fines de semana') || value.includes('fin de semana') || value.includes('weekend')) {
    return [0, 6]
  }
  const range = value.match(
    /(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)\s+a\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado|sunday|monday|tuesday|wednesday|thursday|friday|saturday)/,
  )
  if (range) {
    const start = DAY_INDEX[range[1]]
    const end = DAY_INDEX[range[2]]
    if (start == null || end == null) return null
    const days: number[] = []
    let cursor = start
    for (let i = 0; i < 7; i += 1) {
      days.push(cursor)
      if (cursor === end) break
      cursor = (cursor + 1) % 7
    }
    return days
  }
  const mentioned = Object.entries(DAY_INDEX)
    .filter(([name]) => value.includes(name))
    .map(([, day]) => day)
  return mentioned.length > 0 ? [...new Set(mentioned)] : null
}

function parseClock(text: string): { start: number; end: number } | null {
  const value = fold(text)
  const match = value.match(
    /(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?\s*(?:a|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?/,
  )
  if (!match) return null
  const toMinutes = (hourRaw: string, minuteRaw: string | undefined, suffix: string | undefined) => {
    let hour = Number(hourRaw)
    const minute = Number(minuteRaw ?? '0')
    const mer = suffix?.replace(/\./g, '')
    if (mer === 'pm' && hour < 12) hour += 12
    if (mer === 'am' && hour === 12) hour = 0
    return hour * 60 + minute
  }
  return {
    start: toMinutes(match[1], match[2], match[3]),
    end: toMinutes(match[4], match[5], match[6] ?? match[3]),
  }
}

export function farmHoursText(farm: Farm): string {
  return farm.hours || farm.reservationNote || ''
}

export function farmOpenStatus(farm: Farm, now = new Date(), liveStatus?: FarmerLiveStatus | null): OpenStatus {
  const hours = farmHoursText(farm)
  if (liveStatus === 'open') return { kind: 'open', hours }
  if (liveStatus === 'closed') return { kind: 'closed', hours }
  const text = fold(hours)
  const days = parseDays(hours)
  const clock = parseClock(hours)
  const appointment =
    /cita|reserv|llamar|confirm|coordina|delivery|ordenar por/.test(text) &&
    !/sin reservacion|abierto/.test(text)
  const { day, minutes } = puertoRicoNow(now)

  if (!days) {
    return { kind: 'appointment', hours: hours || (appointment ? hours : '') }
  }

  const inDay = days.includes(day)
  const inTime = clock ? minutes >= clock.start && minutes <= clock.end : true

  if (appointment) return { kind: inDay ? 'appointment' : 'closed', hours }
  if (inDay && inTime) return { kind: 'open', hours }
  return { kind: 'closed', hours }
}

export function openStatusLabel(kind: OpenKind, lang: Lang): string {
  if (kind === 'open') return lang === 'en' ? 'Open now' : 'Abierto ahora'
  if (kind === 'closed') return lang === 'en' ? 'Closed now' : 'Cerrado ahora'
  return lang === 'en' ? 'By appointment' : 'Con cita / Confirmar'
}
