import { X } from 'lucide-react'
import type { Farm } from '../types'
import { useI18n } from '../lib/i18n'
import { CheckInComposer, type CheckInDraft } from './CheckInComposer'

interface CheckInSheetProps {
  farm: Farm
  fallbackPhoto?: string
  alreadyVisited: boolean
  savedLabel?: string
  onClose: () => void
  onSubmit: (draft: CheckInDraft) => Promise<void> | void
}

export function CheckInSheet({
  farm,
  fallbackPhoto,
  alreadyVisited,
  savedLabel,
  onClose,
  onSubmit,
}: CheckInSheetProps) {
  const { t } = useI18n()
  return (
    <div className="modal-backdrop checkin-sheet-backdrop" onClick={onClose}>
      <div
        className="modal checkin-sheet"
        role="dialog"
        aria-labelledby="checkin-sheet-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{farm.municipality}</p>
            <h2 id="checkin-sheet-title">{farm.name}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
        <CheckInComposer
          farm={farm}
          fallbackPhoto={fallbackPhoto}
          alreadyVisited={alreadyVisited}
          savedLabel={savedLabel}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  )
}
