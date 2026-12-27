import type { FarmersMarket } from '../types'
import { marketSchedule, marketStatus } from '../lib/marketHours'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'
import { Store } from 'lucide-react'

interface MarketCardProps {
  market: FarmersMarket
  inRoute: boolean
  placeNote?: string
  onOpen: () => void
  onToggleRoute: () => void
}

export function MarketCard({ market, inRoute, placeNote, onOpen, onToggleRoute }: MarketCardProps) {
  const { t, lang } = useI18n()
  const status = marketStatus(market, lang)
  return (
    <article className="farm-card market-card">
      <button type="button" className="farm-card-main" onClick={onOpen}>
        <p className="market-kicker">
          <Icon icon={Store} size={14} /> {t.marketKicker}
        </p>
        <h3>{lang === 'en' ? market.nameEn : market.name}</h3>
        <p className="farm-place">
          {market.municipality} · {market.region}
          {placeNote ? ` · ${placeNote}` : ''}
        </p>
        <p className={`market-status is-${status.kind}`}>{status.label}</p>
        <p className="farm-card-blurb">{marketSchedule(market, lang)}</p>
      </button>
      <button type="button" className={`route-toggle${inRoute ? ' is-on' : ''}`} onClick={onToggleRoute}>
        {inRoute ? t.inRoute : t.addToRouteShort}
      </button>
    </article>
  )
}
