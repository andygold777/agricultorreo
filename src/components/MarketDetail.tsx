import type { CommunityPulse, FarmersMarket, PulseTag } from '../types'
import { marketRouteId } from '../data/markets'
import { telHref } from '../lib/contact'
import { driveMinutesBetween, driveMinutesFromSanJuan } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { trustForPlace } from '../lib/liveSignals'
import { singleFarmDirectionsUrl, wazeDirectionsUrl } from '../lib/maps'
import { marketSchedule, marketStatus } from '../lib/marketHours'
import type { UserOrigin } from '../types'
import { PulseCard } from './PulseCard'
import { TrustBadge } from './TrustBadge'
import { Store } from 'lucide-react'
import { Icon } from './icons'
import { X } from 'lucide-react'

interface MarketDetailProps {
  market: FarmersMarket
  inRoute: boolean
  origin: UserOrigin | null
  pulses: CommunityPulse[]
  onClose: () => void
  onToggleRoute: () => void
  onPulse: (tags: PulseTag[]) => Promise<void>
}

export function MarketDetail({
  market,
  inRoute,
  origin,
  pulses,
  onClose,
  onToggleRoute,
  onPulse,
}: MarketDetailProps) {
  const { t, lang } = useI18n()
  const status = marketStatus(market, lang)
  const drive = origin ? driveMinutesBetween(origin, market) : driveMinutesFromSanJuan(market)
  const driveLabel = origin ? t.fromYou(drive) : t.fromSanJuan(drive)
  const trust = trustForPlace(market.id, undefined, pulses, null)
  const callHref = telHref(market.phone)
  const webHref = market.website || market.social
  const products = lang === 'en' ? market.productsEn : market.products
  const farmersNote = lang === 'en' ? market.farmersNoteEn : market.farmersNote
  const mapsTarget = {
    googleMapsQuery: market.googleMapsQuery,
    lat: market.lat,
    lng: market.lng,
  }

  return (
    <aside className="detail-panel market-detail" role="dialog" aria-labelledby="market-detail-title">
      <div className="market-hero">
        <div className="market-hero-badge">
          <Icon icon={Store} size={22} />
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="detail-head">
        <div>
          <p className="market-kicker">{t.marketKicker}</p>
          <h2 id="market-detail-title">{lang === 'en' ? market.nameEn : market.name}</h2>
          <p className="farm-place">
            {market.municipality} · {market.region} · {driveLabel}
          </p>
          <div className="tag-row">
            <span className={`market-status is-${status.kind}`}>{status.label}</span>
            <TrustBadge view={trust} />
          </div>
        </div>
      </div>

      <div className="detail-action-bar">
        <a className="btn btn-maps" href={singleFarmDirectionsUrl(mapsTarget)} target="_blank" rel="noreferrer">
          {t.directionsShort}
        </a>
        <a className="btn btn-soft" href={wazeDirectionsUrl(market)} target="_blank" rel="noreferrer">
          {t.waze}
        </a>
        <button type="button" className={`btn ${inRoute ? 'btn-onroute' : 'btn-route'}`} onClick={onToggleRoute}>
          {inRoute ? t.inMyRoute : t.addToMyRoute}
        </button>
      </div>

      <PulseCard placeId={market.id} pulses={pulses} onConfirm={onPulse} />

      <section className="detail-block">
        <h3>{t.marketSchedule}</h3>
        <p>{marketSchedule(market, lang)}</p>
        <p className="note">{market.address}</p>
      </section>

      <section className="detail-block do">
        <h3>{t.marketProducts}</h3>
        <div className="tag-row">
          {products.map((item) => (
            <span key={item} className="staple-tag">
              {item}
            </span>
          ))}
        </div>
        <p>{farmersNote}</p>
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

      <p className="note">{t.marketConfirm}</p>
      <p className="sr-only">{marketRouteId(market.id)}</p>
    </aside>
  )
}
