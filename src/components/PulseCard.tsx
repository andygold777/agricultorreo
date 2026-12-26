import { useState } from 'react'
import type { CommunityPulse, PulseTag } from '../types'
import { useI18n } from '../lib/i18n'
import { trustForPlace, trustLabel } from '../lib/liveSignals'

const TAGS: PulseTag[] = ['open', 'harvest', 'ath', 'closed']
const ROAD_TAGS: PulseTag[] = ['low_car', 'needs_4x4']

interface PulseCardProps {
  placeId: string
  pulses: CommunityPulse[]
  onConfirm: (tags: PulseTag[]) => Promise<void>
}

export function PulseCard({ placeId, pulses, onConfirm }: PulseCardProps) {
  const { t, lang } = useI18n()
  const [tags, setTags] = useState<PulseTag[]>([])
  const [saving, setSaving] = useState(false)
  const trust = trustForPlace(placeId, undefined, pulses, null)

  function toggle(tag: PulseTag) {
    setTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]))
  }

  async function confirm() {
    if (tags.length === 0) return
    setSaving(true)
    try {
      await onConfirm(tags)
      setTags([])
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="pulse-card" aria-labelledby={`pulse-${placeId}`}>
      <p className="eyebrow">{trust.kind === 'live' ? trustLabel(trust, lang) : t.pulseEyebrow}</p>
      <h3 id={`pulse-${placeId}`}>{t.pulseTitle}</h3>
      <div className="practical-chip-row">
        {TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`practical-chip${tags.includes(tag) ? ' is-on' : ''}`}
            aria-pressed={tags.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {t.pulseTag(tag)}
          </button>
        ))}
      </div>
      <div className="practical-chip-row">
        {ROAD_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`practical-chip${tags.includes(tag) ? ' is-on' : ''}`}
            aria-pressed={tags.includes(tag)}
            onClick={() => toggle(tag)}
          >
            {t.pulseTag(tag)}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-maps" onClick={() => void confirm()} disabled={saving || tags.length === 0}>
        {saving ? t.pulseSaving : t.pulseConfirm}
      </button>
    </section>
  )
}
