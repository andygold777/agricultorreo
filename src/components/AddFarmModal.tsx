import { useEffect, useState, type FormEvent } from 'react'
import { ACTIVITIES } from '../lib/activities'
import { guessTownLocation } from '../lib/farms'
import { useI18n } from '../lib/i18n'
import type { ActivityId, FarmCategory, FarmRegion, NewFarmInput } from '../types'

interface AddFarmModalProps {
  pendingPin: { lat: number; lng: number } | null
  pickingLocation: boolean
  initialMunicipality?: string
  onClose: () => void
  onStartPicking: () => void
  onSubmit: (input: NewFarmInput) => void
}

export function AddFarmModal({
  pendingPin,
  pickingLocation,
  initialMunicipality = '',
  onClose,
  onStartPicking,
  onSubmit,
}: AddFarmModalProps) {
  const [name, setName] = useState('')
  const [farmerName, setFarmerName] = useState('')
  const [municipality, setMunicipality] = useState(initialMunicipality)
  const [region, setRegion] = useState<FarmRegion>('Norte')
  const [category, setCategory] = useState<FarmCategory>('comprar')
  const [specialties, setSpecialties] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [activities, setActivities] = useState<ActivityId[]>(['farm-stand'])
  const [error, setError] = useState('')
  const { t, activityLabel, categoryLabel } = useI18n()

  useEffect(() => {
    if (!initialMunicipality) return
    setMunicipality(initialMunicipality)
    const guessed = guessTownLocation(initialMunicipality)
    if (guessed.region) setRegion(guessed.region)
  }, [initialMunicipality])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !municipality.trim()) {
      setError(t.addError)
      return
    }
    onSubmit({
      name,
      farmerName,
      municipality,
      region,
      category,
      farmSize: 'pequena',
      specialties,
      phone,
      notes,
      activities,
      lat: pendingPin?.lat,
      lng: pendingPin?.lng,
    })
  }

  return (
    <div
      className={`modal-backdrop${pickingLocation ? ' is-hidden' : ''}`}
      role="presentation"
      onClick={onClose}
    >
      <div
        className="modal"
        role="dialog"
        aria-labelledby="add-farm-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.free}</p>
            <h2 id="add-farm-title">{t.addTitle}</h2>
            <p className="farm-place">{t.addLead}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>

        <form className="add-form" onSubmit={handleSubmit}>
          <label>
            {t.farmName}
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label>
            {t.farmer}
            <input
              value={farmerName}
              onChange={(event) => setFarmerName(event.target.value)}
              placeholder={t.farmerPlaceholder}
            />
          </label>
          <label>
            {t.town}
            <input
              value={municipality}
              onChange={(event) => {
                const value = event.target.value
                setMunicipality(value)
                const guessed = guessTownLocation(value)
                if (guessed.region) setRegion(guessed.region)
              }}
              required
            />
          </label>
          <label>
            {t.products}
            <input
              value={specialties}
              onChange={(event) => setSpecialties(event.target.value)}
              placeholder={t.productsPlaceholder}
            />
          </label>
          <label>
            {t.phone}
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="787-555-0101"
              inputMode="tel"
            />
          </label>
          <label>
            {t.visitType}
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as FarmCategory)}
            >
              <option value="comprar">{categoryLabel('comprar')}</option>
              <option value="entretenimiento">{categoryLabel('entretenimiento')}</option>
              <option value="ambos">{categoryLabel('ambos')}</option>
            </select>
          </label>
          <fieldset className="activity-picks">
            <legend>{t.experiencesOffer}</legend>
            {ACTIVITIES.map((activity) => {
              const checked = activities.includes(activity.id)
              return (
                <label key={activity.id} className="activity-pick">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setActivities((current) =>
                        checked
                          ? current.filter((item) => item !== activity.id)
                          : [...current, activity.id],
                      )
                    }
                  />
                  <span>
                    {activityLabel(activity.id)}
                  </span>
                </label>
              )
            })}
          </fieldset>
          <label>
            {t.note}
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={2}
              placeholder={t.notePlaceholder}
            />
          </label>
          <button type="button" className="btn btn-soft" onClick={onStartPicking}>
            {t.markMap}
          </button>
          {pendingPin && (
            <p className="note">
              {t.marked(pendingPin.lat.toFixed(5), pendingPin.lng.toFixed(5))}
            </p>
          )}
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-route btn-block">
            {t.putOnMap}
          </button>
        </form>
      </div>
    </div>
  )
}
