import type { Farm, FarmerUpdate, Lang, LiveSignal } from '../types'
import { currentSeason, farmMatchesSeasonItem, seasonItemLabel } from './season'

export interface SurplusView {
  active: boolean
  note: string
  priceNote?: string
}

export function seasonalSurplusNote(farm: Farm, lang: Lang, date = new Date()): string | null {
  const season = currentSeason(date)
  const labels = season.items
    .filter((item) => farmMatchesSeasonItem(farm, item.id))
    .map((item) => seasonItemLabel(item, lang))
  if (labels.length === 0) return null
  return labels.slice(0, 3).join(', ')
}

export function farmSurplus(
  farm: Farm,
  update: FarmerUpdate | null | undefined,
  signal: LiveSignal | undefined,
  lang: Lang,
): SurplusView | null {
  if (update?.surplusThisWeek) {
    return {
      active: true,
      note: update.surplusNote || seasonalSurplusNote(farm, lang) || (lang === 'en' ? 'Seasonal harvest' : 'Cosecha de temporada'),
      priceNote: update.surplusPriceNote,
    }
  }
  if (signal?.surplusAlert?.active) {
    return {
      active: true,
      note: lang === 'en' ? signal.surplusAlert.noteEn || signal.surplusAlert.note : signal.surplusAlert.note,
      priceNote: signal.surplusAlert.priceNote,
    }
  }
  const seasonal = seasonalSurplusNote(farm, lang)
  if (!seasonal) return null
  return { active: true, note: seasonal }
}

export function farmHasSurplus(
  farm: Farm,
  update: FarmerUpdate | null | undefined,
  signal: LiveSignal | undefined,
): boolean {
  return Boolean(farmSurplus(farm, update, signal, 'es')?.active)
}
