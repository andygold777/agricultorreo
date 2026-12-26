import type { TownOption } from '../lib/farms'
import { useI18n } from '../lib/i18n'

interface LocationModalProps {
  towns: TownOption[]
  message: string
  onPickTown: (town: TownOption) => void
  onClose: () => void
}

export function LocationModal({ towns, message, onPickTown, onClose }: LocationModalProps) {
  const { t } = useI18n()
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="location-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.nearMe}</p>
            <h2 id="location-title">{t.chooseTown}</h2>
            <p className="farm-place">{message}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>
        <div className="town-grid">
          {towns.map((town) => (
            <button
              key={town.name}
              type="button"
              className="pill"
              onClick={() => onPickTown(town)}
            >
              {town.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
