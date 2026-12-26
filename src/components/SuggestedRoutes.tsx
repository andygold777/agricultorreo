import { useRef } from 'react'
import { SUGGESTED_ROUTES } from '../data/suggestedRoutes'
import { farmsByIds } from '../lib/farms'
import { formatMiles } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { routeSummary } from '../lib/smartRoutes'
import type { Farm, UserOrigin } from '../types'
import { SmartRouteBuilder } from './SmartRouteBuilder'

interface SuggestedRoutesProps {
  farms: Farm[]
  origin: UserOrigin | null
  activeIds: string[]
  compact?: boolean
  onPick: (farmIds: string[]) => void
  onPlanDay: () => void
}

function sameRoute(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

export function SuggestedRoutes({
  farms,
  origin,
  activeIds,
  compact = false,
  onPick,
  onPlanDay,
}: SuggestedRoutesProps) {
  const { lang, t } = useI18n()
  const scrollerRef = useRef<HTMLDivElement>(null)

  function scrollRoutes(direction: -1 | 1) {
    const node = scrollerRef.current
    if (!node) return
    node.scrollBy({ left: direction * Math.max(220, node.clientWidth - 24), behavior: 'smooth' })
  }

  return (
    <section className="suggested" aria-labelledby="suggested-title">
      <div className="suggested-head">
        <div>
          <h2 id="suggested-title">{t.routes}</h2>
          {!compact && <p>{t.routesLead}</p>}
        </div>
        <div className="suggested-nav">
          <button type="button" onClick={() => scrollRoutes(-1)} aria-label={t.prevRoute}>
            ‹
          </button>
          <button type="button" onClick={() => scrollRoutes(1)} aria-label={t.nextRoute}>
            ›
          </button>
        </div>
      </div>
      <div className="suggested-scroller">
        <div className="suggested-grid" ref={scrollerRef}>
          {SUGGESTED_ROUTES.map((route) => {
            const stops = farmsByIds(farms, route.farmIds)
            const summary = routeSummary(stops)
            const selected = sameRoute(activeIds, route.farmIds)
            return (
              <button
                key={route.id}
                type="button"
                className={`suggested-card${selected ? ' is-on' : ''}`}
                aria-pressed={selected}
                onClick={() => onPick(route.farmIds)}
              >
                <strong>{lang === 'en' ? route.nameEn : route.name}</strong>
                <span className="suggested-meta">
                  {t.routeMeta(stops.length, formatMiles(summary.miles), summary.minutes)}
                </span>
                <small>{lang === 'en' ? route.blurbEn : route.blurb}</small>
              </button>
            )
          })}
        </div>
      </div>
      {!compact && (
        <>
          <button type="button" className="btn btn-soft btn-block plan-launch" onClick={onPlanDay}>
            {t.planDay}
          </button>
          <SmartRouteBuilder farms={farms} origin={origin} onGenerate={onPick} />
        </>
      )}
    </section>
  )
}
