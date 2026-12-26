import type { PracticalTagId } from '../types'
import { useI18n } from '../lib/i18n'
import { PRACTICAL_TAG_ICONS, PRACTICAL_TAGS } from '../lib/practicalTags'
import { Icon } from './icons'

export function practicalTagLabel(
  tag: PracticalTagId,
  t: {
    tagAth: string
    tagLowCar: string
    tag4x4: string
    tagKids: string
    tagEarly: string
    tagShade: string
  },
): string {
  return {
    ath_movil: t.tagAth,
    low_car: t.tagLowCar,
    needs_4x4: t.tag4x4,
    kid_friendly: t.tagKids,
    arrive_early: t.tagEarly,
    shaded_breezy: t.tagShade,
  }[tag]
}

export function PracticalBadges({ counts }: { counts: Record<PracticalTagId, number> }) {
  const { t } = useI18n()
  const visible = PRACTICAL_TAGS.filter((tag) => counts[tag] > 0)
  if (visible.length === 0) return null
  return (
    <div className="practical-badges">
      {visible.map((tag) => (
        <span key={tag} className="practical-badge">
          <Icon icon={PRACTICAL_TAG_ICONS[tag]} size={13} />
          {practicalTagLabel(tag, t)}
          {counts[tag] > 1 ? ` · ${counts[tag]}` : ''}
        </span>
      ))}
    </div>
  )
}
