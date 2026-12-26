import { useState, type FormEvent } from 'react'
import type { Farm, FarmerUpdate, HarvestUpdate } from '../types'
import { FarmerUpdateCard } from './FarmerUpdateCard'
import { harvestMessage, harvestWhatsappHref } from '../lib/harvestFeed'
import { useI18n } from '../lib/i18n'

interface LiveHarvestModalProps {
  updates: HarvestUpdate[]
  farms: Farm[]
  apiOnline: boolean
  embedded?: boolean
  onClose: () => void
  onOpenFarm: (id: string) => void
  onPublish: (input: {
    farmId: string
    farmName: string
    municipality: string
    message: string
    deal: string
    whatsapp: string
  }) => Promise<void>
  farmerUpdates?: FarmerUpdate[]
  onOpenFarmerPortal?: () => void
}

export function LiveHarvestModal({
  updates,
  farms,
  apiOnline,
  embedded = false,
  onClose,
  onOpenFarm,
  onPublish,
  farmerUpdates = [],
  onOpenFarmerPortal,
}: LiveHarvestModalProps) {
  const { t, lang } = useI18n()
  const [composing, setComposing] = useState(false)
  const [farmId, setFarmId] = useState(farms[0]?.id ?? '')
  const [farmName, setFarmName] = useState(farms[0]?.name ?? '')
  const [municipality, setMunicipality] = useState(farms[0]?.municipality ?? '')
  const [message, setMessage] = useState('')
  const [deal, setDeal] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function pickFarm(id: string) {
    setFarmId(id)
    const farm = farms.find((item) => item.id === id)
    if (!farm) return
    setFarmName(farm.name)
    setMunicipality(farm.municipality)
    if (farm.phone) setWhatsapp(farm.phone)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!farmName.trim() || !municipality.trim() || !message.trim()) {
      setError(t.harvestError)
      return
    }
    setSaving(true)
    setError('')
    try {
      await onPublish({
        farmId,
        farmName: farmName.trim(),
        municipality: municipality.trim(),
        message: message.trim(),
        deal: deal.trim(),
        whatsapp: whatsapp.trim(),
      })
      setMessage('')
      setDeal('')
      setComposing(false)
    } catch {
      setError(t.harvestError)
    } finally {
      setSaving(false)
    }
  }

  const body = (
      <div
        className={embedded ? 'mode-page harvest-page' : 'modal harvest-modal'}
        role={embedded ? undefined : 'dialog'}
        aria-labelledby="harvest-title"
        onClick={embedded ? undefined : (event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.liveEyebrow}</p>
            <h2 id="harvest-title">{t.liveTitle}</h2>
            <p className="farm-place">{apiOnline ? t.liveLeadOnline : t.liveLeadOffline}</p>
          </div>
          {!embedded && (
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
              ×
            </button>
          )}
        </div>

        {onOpenFarmerPortal && (
          <button type="button" className="btn btn-maps btn-block" onClick={onOpenFarmerPortal}>
            {t.farmerPublish30}
          </button>
        )}
        <button type="button" className="btn btn-add btn-block" onClick={() => setComposing((value) => !value)}>
          {t.livePublish}
        </button>
        {farmerUpdates.length > 0 && (
          <div className="farmer-live-feed">
            {farmerUpdates.map((update) => (
              <button
                key={update.id}
                type="button"
                className="farmer-live-item"
                onClick={() => onOpenFarm(update.farmId)}
              >
                <FarmerUpdateCard update={update} />
              </button>
            ))}
          </div>
        )}

        {composing && (
          <form className="add-form" onSubmit={(event) => void handleSubmit(event)}>
            <label>
              {t.liveFarmPick}
              <select value={farmId} onChange={(event) => pickFarm(event.target.value)}>
                {farms.map((farm) => (
                  <option key={farm.id} value={farm.id}>
                    {farm.name} · {farm.municipality}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t.farmName}
              <input value={farmName} onChange={(event) => setFarmName(event.target.value)} />
            </label>
            <label>
              {t.town}
              <input value={municipality} onChange={(event) => setMunicipality(event.target.value)} />
            </label>
            <label>
              {t.liveMessage}
              <textarea
                rows={3}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t.liveMessagePlaceholder}
              />
            </label>
            <label>
              {t.liveDeal}
              <input
                value={deal}
                onChange={(event) => setDeal(event.target.value)}
                placeholder={t.liveDealPlaceholder}
              />
            </label>
            <label>
              {t.phone}
              <input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-maps" disabled={saving}>
              {saving ? t.livePublishing : t.liveSend}
            </button>
          </form>
        )}

        <ul className="harvest-feed">
          {updates.map((update) => {
            const wa = harvestWhatsappHref(update.whatsapp)
            return (
              <li key={update.id} className={update.example ? 'is-example' : ''}>
                <div className="harvest-feed-head">
                  <strong>{update.farmName}</strong>
                  <span>{update.municipality}</span>
                </div>
                {update.example && <em className="example-chip">{t.liveExample}</em>}
                <p>{harvestMessage(update, lang)}</p>
                {update.deal && <p className="harvest-deal">{update.deal}</p>}
                <div className="harvest-feed-actions">
                  {update.farmId && (
                    <button type="button" className="btn btn-soft" onClick={() => onOpenFarm(update.farmId!)}>
                      {t.liveOpenFarm}
                    </button>
                  )}
                  {wa && (
                    <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">
                      {t.whatsapp}
                    </a>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
  )

  if (embedded) return body

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {body}
    </div>
  )
}
