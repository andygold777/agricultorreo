import type { LucideIcon } from 'lucide-react'
import { Baby, Car, Clock3, Mountain, Smartphone, Trees } from 'lucide-react'
import type { PracticalTagId } from '../types'

export const PRACTICAL_TAGS: PracticalTagId[] = [
  'ath_movil',
  'low_car',
  'needs_4x4',
  'kid_friendly',
  'arrive_early',
  'shaded_breezy',
]

export const PRACTICAL_TAG_ICONS: Record<PracticalTagId, LucideIcon> = {
  ath_movil: Smartphone,
  low_car: Car,
  needs_4x4: Mountain,
  kid_friendly: Baby,
  arrive_early: Clock3,
  shaded_breezy: Trees,
}

export function isPracticalTag(value: string): value is PracticalTagId {
  return PRACTICAL_TAGS.includes(value as PracticalTagId)
}
