import type { Farm } from '../types'
import { useI18n } from '../lib/i18n'

interface SurplusStripProps {
  farms: Farm[]
  noteFor: (farm: Farm) => string
  onOpen: (id: string) => void
  onDismiss: () => void
}

export function SurplusStrip({ farms, noteFor, onOpen, onDismiss }: SurplusStripProps) {
  const { t } = useI18n()
  if (farms.length === 0) return null
  return (
    <section className="surplus-strip" aria-label={t.surplusStripTitle}>
      <div className="season-strip-head">
        <span className="season-kicker">{t.surplusStripTitle}</span>
        <button type="button" className="text-link" onClick={onDismiss}>
          {t.surplusDismiss}
        </button>
      </div>
      <div className="surplus-strip-row">
        {farms.slice(0, 4).map((farm) => (
          <button key={farm.id} type="button" className="surplus-chip" onClick={() => onOpen(farm.id)}>
            <strong>{farm.name}</strong>
            <span>{noteFor(farm)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
