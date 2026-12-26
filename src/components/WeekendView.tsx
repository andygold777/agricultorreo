import { useMemo, useState, type FormEvent } from 'react'
import type { CommunityEvent, Farm } from '../types'
import { eventMessage, eventTitle, eventWhen } from '../lib/events'
import { assignFarmPhotos, type FarmPhotoInfo } from '../lib/farmPhotos'
import { harvestWhatsappHref } from '../lib/harvestFeed'
import { useI18n } from '../lib/i18n'
import { singleFarmDirectionsUrl } from '../lib/maps'
import { weekendCollections, type WeekendCollectionId } from '../lib/weekend'
import { farmMatchesSeason, type SeasonItemId } from '../lib/season'
import { FarmPhoto } from './FarmPhoto'
import { SeasonBanner } from './SeasonBanner'
import { Icon, WEEKEND_ICONS } from './icons'

interface WeekendViewProps {
  farms: Farm[]
  events: CommunityEvent[]
  apiOnline: boolean
  routeIds: string[]
  onOpenFarm: (id: string) => void
  onToggleRoute: (id: string) => void
  onSeasonPick: (item: SeasonItemId | 'all' | null) => void
  seasonFilter: SeasonItemId | 'all' | null
  onPublish: (input: {
    title: string
    farmId: string
    farmName: string
    municipality: string
    whenLabel: string
    message: string
    whatsapp: string
  }) => Promise<void>
  onLoadCollection?: (farmIds: string[], slug?: string) => void
  onSharePlan?: (slug: string, farmIds: string[], title: string) => void
}

export function WeekendView({
  farms,
  events,
  apiOnline,
  routeIds,
  onOpenFarm,
  onToggleRoute,
  onSeasonPick,
  seasonFilter,
  onPublish,
  onLoadCollection,
  onSharePlan,
}: WeekendViewProps) {
  const { t, lang } = useI18n()
  const [openCollection, setOpenCollection] = useState<WeekendCollectionId | null>(null)
  const seasonFarms = useMemo(
    () => (seasonFilter ? farms.filter((farm) => farmMatchesSeason(farm, seasonFilter)) : farms),
    [farms, seasonFilter],
  )
  const collections = useMemo(
    () => weekendCollections(seasonFarms).filter((collection) => collection.farms.length > 0),
    [seasonFarms],
  )
  const photos = useMemo(() => {
    const assigned = new Map<string, FarmPhotoInfo>()
    for (const collection of collections) {
      for (const [farmId, photo] of assignFarmPhotos(collection.farms)) {
        assigned.set(`${collection.id}:${farmId}`, photo)
      }
    }
    return assigned
  }, [collections])
  const [composing, setComposing] = useState(false)
  const [title, setTitle] = useState('')
  const [farmId, setFarmId] = useState(farms[0]?.id ?? '')
  const [farmName, setFarmName] = useState(farms[0]?.name ?? '')
  const [municipality, setMunicipality] = useState(farms[0]?.municipality ?? '')
  const [whenLabel, setWhenLabel] = useState('')
  const [message, setMessage] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const titles: Record<WeekendCollectionId, string> = {
    cafe: t.weekendCoffee,
    familia: t.weekendFamily,
    sanjuan: t.weekendSanJuan,
    almuerzo: t.weekendLunch,
    oeste: t.weekendWest,
  }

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
    if (!title.trim() || !farmName.trim() || !municipality.trim() || !message.trim()) {
      setError(t.eventError)
      return
    }
    setSaving(true)
    setError('')
    try {
      await onPublish({
        title: title.trim(),
        farmId,
        farmName: farmName.trim(),
        municipality: municipality.trim(),
        whenLabel: whenLabel.trim() || t.eventWhenDefault,
        message: message.trim(),
        whatsapp: whatsapp.trim(),
      })
      setTitle('')
      setMessage('')
      setWhenLabel('')
      setComposing(false)
    } catch {
      setError(t.eventError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mode-page weekend-page" aria-labelledby="weekend-title">
      <div className="mode-page-head">
        <p className="eyebrow">{t.weekendEyebrow}</p>
        <h1 id="weekend-title">{t.weekendTitle}</h1>
        <p className="farm-place">{t.weekendLead}</p>
      </div>

      <SeasonBanner active={seasonFilter} onPick={onSeasonPick} />

      {seasonFilter && collections.length === 0 && <p className="empty-list">{t.seasonEmpty}</p>}

      <div className="weekend-collection-picks">
        {collections.map((collection) => (
          <button
            key={collection.id}
            type="button"
            className={`weekend-collection-pick${openCollection === collection.id ? ' is-on' : ''}`}
            onClick={() => setOpenCollection(collection.id)}
          >
            <Icon icon={WEEKEND_ICONS[collection.id]} size={16} />
            {titles[collection.id]}
          </button>
        ))}
      </div>

      {collections
        .filter((collection) => !openCollection || collection.id === openCollection)
        .map((collection) => (
        <section key={collection.id} className="weekend-collection">
          <h2>
            <Icon icon={WEEKEND_ICONS[collection.id]} size={18} /> {titles[collection.id]}
          </h2>
          <div className="weekend-plan-actions">
            {onLoadCollection && (
              <button
                type="button"
                className="btn btn-route"
                onClick={() =>
                  onLoadCollection(
                    collection.farms.map((farm) => farm.id),
                    collection.slug,
                  )
                }
              >
                {t.loadCollection}
              </button>
            )}
            {onSharePlan && (
              <button
                type="button"
                className="btn btn-maps"
                onClick={() =>
                  onSharePlan(
                    collection.slug,
                    collection.farms.map((farm) => farm.id),
                    titles[collection.id],
                  )
                }
              >
                {t.sharePlan}
              </button>
            )}
          </div>
          <div className="weekend-scroller">
            {collection.farms.map((farm) => (
              <article key={farm.id} className="weekend-card">
                <button type="button" className="weekend-card-photo" onClick={() => onOpenFarm(farm.id)}>
                  <FarmPhoto farm={farm} variant="weekend" photo={photos.get(`${collection.id}:${farm.id}`)} />
                </button>
                <div className="weekend-card-body">
                  <strong>{farm.name}</strong>
                  <small>
                    {farm.municipality} · {farm.region}
                  </small>
                  <div className="weekend-card-actions">
                    <button
                      type="button"
                      className={`btn btn-soft${routeIds.includes(farm.id) ? ' is-on' : ''}`}
                      onClick={() => onToggleRoute(farm.id)}
                    >
                      {routeIds.includes(farm.id) ? t.inRoute : t.addToRouteShort}
                    </button>
                    <a
                      className="btn btn-maps"
                      href={singleFarmDirectionsUrl(farm)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t.weekendMaps}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="weekend-events">
        <div className="weekend-events-head">
          <div>
            <h2>{t.weekendEvents}</h2>
            <p className="farm-place">{apiOnline ? t.weekendEventsLead : t.weekendEventsOffline}</p>
          </div>
          <button type="button" className="btn btn-add" onClick={() => setComposing((value) => !value)}>
            {t.eventPublish}
          </button>
        </div>

        {composing && (
          <form className="add-form" onSubmit={(event) => void handleSubmit(event)}>
            <label>
              {t.eventTitle}
              <input value={title} onChange={(event) => setTitle(event.target.value)} />
            </label>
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
              {t.eventWhen}
              <input
                value={whenLabel}
                onChange={(event) => setWhenLabel(event.target.value)}
                placeholder={t.eventWhenDefault}
              />
            </label>
            <label>
              {t.eventMessage}
              <textarea rows={3} value={message} onChange={(event) => setMessage(event.target.value)} />
            </label>
            <label>
              {t.phone}
              <input value={whatsapp} onChange={(event) => setWhatsapp(event.target.value)} />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-maps" disabled={saving}>
              {saving ? t.livePublishing : t.eventSend}
            </button>
          </form>
        )}

        <div className="weekend-event-grid">
          {events.map((item) => {
            const farm = item.farmId ? farms.find((entry) => entry.id === item.farmId) : undefined
            const wa = harvestWhatsappHref(item.whatsapp)
            return (
              <article key={item.id} className={`weekend-event${item.example ? ' is-example' : ''}`}>
                {item.example && <em className="example-chip">{t.eventExample}</em>}
                <strong>{eventTitle(item, lang)}</strong>
                <small>
                  {item.farmName} · {item.municipality} · {eventWhen(item, lang)}
                </small>
                <p>{eventMessage(item, lang)}</p>
                <div className="weekend-card-actions">
                  {farm && (
                    <button
                      type="button"
                      className={`btn btn-soft${routeIds.includes(farm.id) ? ' is-on' : ''}`}
                      onClick={() => onToggleRoute(farm.id)}
                    >
                      {routeIds.includes(farm.id) ? t.inRoute : t.addToRouteShort}
                    </button>
                  )}
                  {farm && (
                    <a
                      className="btn btn-maps"
                      href={singleFarmDirectionsUrl(farm)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {t.weekendMaps}
                    </a>
                  )}
                  {wa && (
                    <a className="btn btn-whatsapp" href={wa} target="_blank" rel="noreferrer">
                      {t.whatsapp}
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </section>
  )
}
