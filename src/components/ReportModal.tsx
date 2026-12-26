import { useState, type FormEvent } from 'react'
import type { Farm } from '../types'
import { useI18n } from '../lib/i18n'

interface ReportModalProps {
  farm: Farm
  onClose: () => void
  onSubmit: (note: string) => void
}

export function ReportModal({ farm, onClose, onSubmit }: ReportModalProps) {
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const { t } = useI18n()

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!note.trim()) return
    onSubmit(note.trim())
    setSent(true)
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-labelledby="report-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.reportEyebrow}</p>
            <h2 id="report-title">{t.reportTitle}</h2>
            <p className="farm-place">{farm.name}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>
        {sent ? (
          <p className="note">{t.reportThanks}</p>
        ) : (
          <form className="add-form" onSubmit={handleSubmit}>
            <label>
              {t.reportWhat}
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={4}
                placeholder={t.reportPlaceholder}
                required
              />
            </label>
            <button type="submit" className="btn btn-route btn-block">
              {t.reportSend}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
