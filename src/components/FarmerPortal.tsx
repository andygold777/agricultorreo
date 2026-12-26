import { useMemo, useState } from 'react'
import { X } from 'lucide-react'
import type { Farm, FarmerLiveStatus, FarmerUpdate } from '../types'
import { FARMER_ACTIVITY_CHIPS, HARVEST_CHIPS, farmerDirectLink } from '../lib/farmerUpdates'
import { useI18n } from '../lib/i18n'
import { CameraDropzone } from './CameraDropzone'
import { farmerActivityLabel, harvestLabel } from './FarmerUpdateCard'

interface FarmerPortalProps {
  farms: Farm[]
  farmId: string
  existing?: FarmerUpdate | null
  onClose: () => void
  onFarmChange: (farmId: string) => void
  onSubmit: (update: Omit<FarmerUpdate, 'id' | 'createdAt'>) => Promise<void>
}

export function FarmerPortal({
  farms,
  farmId,
  existing,
  onClose,
  onFarmChange,
  onSubmit,
}: FarmerPortalProps) {
  const { t } = useI18n()
  const farm = farms.find((item) => item.id === farmId) ?? farms[0]
  const [harvests, setHarvests] = useState<string[]>(existing?.harvests ?? [])
  const [customHarvest, setCustomHarvest] = useState(existing?.customHarvest ?? '')
  const [photoDataUrl, setPhotoDataUrl] = useState(existing?.photoDataUrl ?? '')
  const [activities, setActivities] = useState<string[]>(existing?.activities ?? [])
  const [notice, setNotice] = useState(existing?.notice ?? '')
  const [liveStatus, setLiveStatus] = useState<FarmerLiveStatus>(existing?.liveStatus ?? 'normal')
  const [surplusThisWeek, setSurplusThisWeek] = useState(Boolean(existing?.surplusThisWeek))
  const [surplusNote, setSurplusNote] = useState(existing?.surplusNote ?? '')
  const [surplusPriceNote, setSurplusPriceNote] = useState(existing?.surplusPriceNote ?? '')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  const selectedId = farm?.id ?? farmId
  const link = useMemo(() => (selectedId ? farmerDirectLink(selectedId) : ''), [selectedId])

  function toggle(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  async function handleSubmit() {
    if (!farm) return
    setSaving(true)
    try {
      await onSubmit({
        farmId: farm.id,
        farmName: farm.name,
        municipality: farm.municipality,
        harvests,
        customHarvest,
        photoDataUrl,
        activities,
        notice,
        liveStatus,
        surplusThisWeek,
        surplusNote,
        surplusPriceNote,
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal farmer-portal"
        role="dialog"
        aria-labelledby="farmer-portal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.farmerSoy}</p>
            <h2 id="farmer-portal-title">{t.farmerPortalTitle}</h2>
            <p className="farm-place">{t.farmerPortalLead}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <label>
          {t.farmerPickFarm}
          <select value={selectedId} onChange={(event) => onFarmChange(event.target.value)}>
            {farms.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.municipality}
              </option>
            ))}
          </select>
        </label>

        <p className="pill-label">{t.farmerHarvest}</p>
        <div className="practical-chip-row">
          {HARVEST_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`practical-chip${harvests.includes(chip) ? ' is-on' : ''}`}
              aria-pressed={harvests.includes(chip)}
              onClick={() => toggle(harvests, chip, setHarvests)}
            >
              {harvestLabel(chip, t)}
            </button>
          ))}
        </div>
        <label>
          {t.farmerCustomHarvest}
          <input value={customHarvest} onChange={(event) => setCustomHarvest(event.target.value)} />
        </label>
        <CameraDropzone photoDataUrl={photoDataUrl} hint={t.farmerPhotoHint} onChange={setPhotoDataUrl} />

        <p className="pill-label">{t.farmerActivities}</p>
        <div className="practical-chip-row">
          {FARMER_ACTIVITY_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`practical-chip${activities.includes(chip) ? ' is-on' : ''}`}
              aria-pressed={activities.includes(chip)}
              onClick={() => toggle(activities, chip, setActivities)}
            >
              {farmerActivityLabel(chip, t)}
            </button>
          ))}
        </div>

        <label>
          {t.farmerNotice}
          <input
            value={notice}
            onChange={(event) => setNotice(event.target.value)}
            placeholder={t.farmerNoticePlaceholder}
          />
        </label>

        <p className="pill-label">{t.farmerStatus}</p>
        <div className="practical-chip-row">
          {(['normal', 'open', 'closed'] as FarmerLiveStatus[]).map((status) => (
            <button
              key={status}
              type="button"
              className={`practical-chip${liveStatus === status ? ' is-on' : ''}`}
              aria-pressed={liveStatus === status}
              onClick={() => setLiveStatus(status)}
            >
              {status === 'open' ? t.farmerStatusOpen : status === 'closed' ? t.farmerStatusClosed : t.farmerStatusNormal}
            </button>
          ))}
        </div>

        <label className="start-toggle">
          <input
            type="checkbox"
            checked={surplusThisWeek}
            onChange={(event) => setSurplusThisWeek(event.target.checked)}
          />
          <span>{t.farmerSurplus}</span>
        </label>
        {surplusThisWeek && (
          <>
            <label>
              {t.farmerSurplusNote}
              <input
                value={surplusNote}
                onChange={(event) => setSurplusNote(event.target.value)}
                placeholder={t.farmerSurplusNotePlaceholder}
              />
            </label>
            <label>
              {t.farmerSurplusPrice}
              <input
                value={surplusPriceNote}
                onChange={(event) => setSurplusPriceNote(event.target.value)}
                placeholder={t.farmerSurplusPricePlaceholder}
              />
            </label>
          </>
        )}

        <button type="button" className="btn btn-soft btn-block" onClick={() => void copyLink()}>
          {copied ? t.farmerCopied : t.farmerCopyLink}
        </button>
        <button type="button" className="btn btn-maps btn-block" onClick={() => void handleSubmit()} disabled={saving}>
          {saving ? t.farmerSaving : t.farmerSave}
        </button>
      </div>
    </div>
  )
}
