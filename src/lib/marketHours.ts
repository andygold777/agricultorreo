import type { FarmersMarket, Lang } from '../types'

const PR_TZ = 'America/Puerto_Rico'

export interface MarketStatus {
  kind: 'open' | 'weekend' | 'later' | 'confirm'
  label: string
}

function prParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: PR_TZ,
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(read('weekday'))
  return {
    weekday,
    day: Number(read('day')),
    hour: Number(read('hour')),
    minute: Number(read('minute')),
  }
}

function minutesOf(value: string): number {
  const [hour, minute] = value.split(':').map(Number)
  return hour * 60 + minute
}

function weekOfMonth(day: number): number {
  return Math.ceil(day / 7)
}

function matchesWeek(market: FarmersMarket, day: number): boolean {
  if (!market.weeksOfMonth || market.weeksOfMonth.length === 0) return true
  return market.weeksOfMonth.includes(weekOfMonth(day))
}

function openOn(market: FarmersMarket, weekday: number, day: number, nowMinutes: number): boolean {
  if (market.confirmHours || market.hours.length === 0) return false
  if (!matchesWeek(market, day)) return false
  return market.hours.some(
    (slot) => slot.days.includes(weekday) && nowMinutes >= minutesOf(slot.start) && nowMinutes < minutesOf(slot.end),
  )
}

function runsOn(market: FarmersMarket, weekday: number, day: number): boolean {
  if (market.confirmHours) return weekday === 0 || weekday === 6
  if (!matchesWeek(market, day)) return false
  return market.hours.some((slot) => slot.days.includes(weekday))
}

export function marketStatus(market: FarmersMarket, lang: Lang, date = new Date()): MarketStatus {
  const now = prParts(date)
  const nowMinutes = now.hour * 60 + now.minute
  if (market.confirmHours) {
    return {
      kind: 'confirm',
      label: lang === 'en' ? 'Confirm hours' : 'Confirmar horario',
    }
  }
  if (openOn(market, now.weekday, now.day, nowMinutes)) {
    return { kind: 'open', label: lang === 'en' ? 'Open today' : 'Abierto hoy' }
  }
  const weekendDays = [6, 0]
  const weekendSoon = weekendDays.some((weekday) => {
    const delta = (weekday - now.weekday + 7) % 7
    if (delta === 0) return runsOn(market, weekday, now.day) && nowMinutes < 18 * 60
    const futureDay = now.day + delta
    return runsOn(market, weekday, futureDay)
  })
  if (weekendSoon && (now.weekday === 5 || now.weekday === 6 || now.weekday === 0)) {
    return { kind: 'weekend', label: lang === 'en' ? 'This weekend' : 'Este fin de semana' }
  }
  if (runsOn(market, now.weekday, now.day)) {
    return { kind: 'later', label: lang === 'en' ? 'Today, outside current hours' : 'Hoy, fuera de horario' }
  }
  return { kind: 'later', label: lang === 'en' ? 'See schedule' : 'Ver horario' }
}

export function marketSchedule(market: FarmersMarket, lang: Lang): string {
  return lang === 'en' ? market.scheduleEn : market.scheduleEs
}
