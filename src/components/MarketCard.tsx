import type { FarmersMarket } from '../types'
import { singleFarmDirectionsUrl } from '../lib/maps'
import { marketSchedule, marketStatus } from '../lib/marketHours'
import { useI18n } from '../lib/i18n'
import type { ProduceMatch } from '../lib/produceSearch'
import { Icon } from './icons'
import { Store } from 'lucide-react'

interface MarketCardProps {
  market: FarmersMarket
  inRoute: boolean
  placeNote?: string
  produceMatch?: ProduceMatch
  onOpen: () => void
  onToggleRoute: () => void
}

export function MarketCard({ market, inRoute, placeNote, produceMatch, onOpen, onToggleRoute }: MarketCardProps) {
  const { t, lang } = useI18n()
  const status = marketStatus(market, lang)
  const schedule = marketSchedule(market, lang)
  const matchLabel =
    produceMatch && produceMatch.matchCount > 0
      ? produceMatch.requestedCount > 1
        ? t.matchHaveAll(produceMatch.matchCount, produceMatch.requestedCount, produceMatch.matchedProducts.join(' · '))
        : t.matchHave(produceMatch.matchedProducts.join(' · '))
      : ''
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
        <p className="farm-card-blurb">{schedule}</p>
      </button>
      {matchLabel && (
        <div className="produce-match-block">
          <p className="produce-match-badge">{matchLabel}</p>
          <p className="how-to-buy">{t.howToBuyMarket(schedule)}</p>
          <a
            className="btn btn-maps"
            href={singleFarmDirectionsUrl({ googleMapsQuery: market.googleMapsQuery })}
            target="_blank"
            rel="noreferrer"
          >
            {t.directionsShort}
          </a>
        </div>
      )}
      <button type="button" className={`route-toggle${inRoute ? ' is-on' : ''}`} onClick={onToggleRoute}>
        {inRoute ? t.inRoute : t.addToRouteShort}
      </button>
    </article>
  )
}
