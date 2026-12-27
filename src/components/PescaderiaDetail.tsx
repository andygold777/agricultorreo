import type { CommunityPulse, Pescaderia, PulseTag, UserOrigin } from '../types'
import { PESCADERIA_WHATSAPP, pescaderiaRouteId } from '../data/pescaderias'
import { telHref, whatsappHref } from '../lib/contact'
import { driveMinutesBetween, driveMinutesFromSanJuan } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { trustForPlace } from '../lib/liveSignals'
import { singleFarmDirectionsUrl, wazeDirectionsUrl } from '../lib/maps'
import { PulseCard } from './PulseCard'
import { TrustBadge } from './TrustBadge'
import { Fish, X } from 'lucide-react'
import { Icon } from './icons'

interface PescaderiaDetailProps {
  item: Pescaderia
  inRoute: boolean
  origin: UserOrigin | null
  pulses: CommunityPulse[]
  onClose: () => void
  onToggleRoute: () => void
  onPulse: (tags: PulseTag[]) => Promise<void>
}

export function PescaderiaDetail({
  item,
  inRoute,
  origin,
  pulses,
  onClose,
  onToggleRoute,
  onPulse,
}: PescaderiaDetailProps) {
  const { t, lang } = useI18n()
  const drive = origin ? driveMinutesBetween(origin, item) : driveMinutesFromSanJuan(item)
  const driveLabel = origin ? t.fromYou(drive) : t.fromSanJuan(drive)
  const trust = trustForPlace(item.id, undefined, pulses, null)
  const callHref = telHref(item.phone)
  const waHref = whatsappHref(item.phone, PESCADERIA_WHATSAPP)
  const webHref = item.website || item.instagram
  const mapsTarget = {
    googleMapsQuery: `${item.name}, ${item.address}`,
    lat: item.lat,
    lng: item.lng,
  }

  return (
    <aside className="detail-panel pescaderia-detail" role="dialog" aria-labelledby="pescaderia-detail-title">
      <div className="market-hero pescaderia-hero">
        <div className="market-hero-badge pescaderia-hero-badge">
          <Icon icon={Fish} size={22} />
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="detail-head">
        <div>
          <p className="pescaderia-kicker">{t.pescaderiaKicker}</p>
          <h2 id="pescaderia-detail-title">{item.name}</h2>
          <p className="farm-place">
            {item.municipality} · {item.region} · {driveLabel}
          </p>
          <div className="tag-row">
            <TrustBadge view={trust} />
          </div>
        </div>
      </div>

      <div className="detail-action-bar">
        <a className="btn btn-maps" href={singleFarmDirectionsUrl(mapsTarget)} target="_blank" rel="noreferrer">
          {t.directionsShort}
        </a>
        <a className="btn btn-soft" href={wazeDirectionsUrl(item)} target="_blank" rel="noreferrer">
          {t.waze}
        </a>
        <button type="button" className={`btn ${inRoute ? 'btn-onroute' : 'btn-route'}`} onClick={onToggleRoute}>
          {inRoute ? t.inMyRoute : t.addToMyRoute}
        </button>
        {waHref && (
          <a className="btn btn-whatsapp" href={waHref} target="_blank" rel="noreferrer">
            {t.pescaderiaWhatsapp}
          </a>
        )}
      </div>

      <PulseCard placeId={item.id} pulses={pulses} onConfirm={onPulse} />

      <section className="detail-block">
        <h3>{t.marketSchedule}</h3>
        <p>{lang === 'en' ? item.scheduleTextEn : item.scheduleText}</p>
        <p className="note">{item.address}</p>
      </section>

      <section className="detail-block do">
        <h3>{t.pescaderiaCatch}</h3>
        <div className="tag-row">
          {item.products.map((product) => (
            <span key={product} className="staple-tag">
              {product}
            </span>
          ))}
        </div>
        <p>{lang === 'en' ? item.highlightsEn : item.highlights}</p>
      </section>

      <div className="contact-actions">
        {callHref && (
          <a className="btn btn-soft" href={callHref}>
            {t.call}
          </a>
        )}
        {webHref && (
          <a className="btn btn-soft" href={webHref} target="_blank" rel="noreferrer">
            {t.web}
          </a>
        )}
      </div>

      <p className="note">{t.pescaderiaConfirm}</p>
      <p className="sr-only">{pescaderiaRouteId(item.id)}</p>
    </aside>
  )
}
