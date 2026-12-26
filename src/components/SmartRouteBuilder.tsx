import { useState } from 'react'
import type { Farm, UserOrigin } from '../types'
import { useI18n } from '../lib/i18n'
import {
  buildSmartRoute,
  farmMatchesVibe,
  type RouteStopCount,
  type RouteVibe,
} from '../lib/smartRoutes'
import { roadMiles, SAN_JUAN } from '../lib/geo'

interface SmartRouteBuilderProps {
  farms: Farm[]
  origin: UserOrigin | null
  onGenerate: (farmIds: string[]) => void
}

const VIBES: RouteVibe[] = ['todo', 'cafe-cacao', 'familia', 'compra']
const STOP_COUNTS: RouteStopCount[] = [3, 4, 5]

export function SmartRouteBuilder({ farms, origin, onGenerate }: SmartRouteBuilderProps) {
  const { t } = useI18n()
  const [vibe, setVibe] = useState<RouteVibe>('todo')
  const [stopCount, setStopCount] = useState<RouteStopCount>(4)
  const [message, setMessage] = useState('')

  const vibeLabel: Record<RouteVibe, string> = {
    todo: t.vibeAll,
    'cafe-cacao': t.vibeCoffee,
    familia: t.vibeFamily,
    compra: t.vibeShop,
  }

  const matching = farms.filter((farm) => farmMatchesVibe(farm, vibe))
  const nearSanJuan = matching.filter((farm) => roadMiles(SAN_JUAN, farm) <= 55).length
  const startLabel = origin
    ? t.routeFromGps
    : nearSanJuan >= stopCount
      ? t.routeFromSanJuan
      : t.routeFromCluster

  function generate() {
    const route = buildSmartRoute(farms, vibe, stopCount, origin)
    if (route.farms.length === 0) {
      setMessage(t.generateEmpty)
      return
    }
    setMessage('')
    onGenerate(route.farms.map((farm) => farm.id))
  }

  return (
    <section className="smart-builder" aria-labelledby="smart-route-title">
      <h3 id="smart-route-title">{t.smartRoute}</h3>
      <p>{t.smartRouteLead}</p>
      <p className="smart-origin">{startLabel}</p>
      <div className="smart-vibes" role="group" aria-label={t.smartRoute}>
        {VIBES.map((item) => (
          <button
            key={item}
            type="button"
            className={`pill${vibe === item ? ' is-on' : ''}`}
            aria-pressed={vibe === item}
            onClick={() => setVibe(item)}
          >
            {vibeLabel[item]}
          </button>
        ))}
      </div>
      <div className="smart-stops" role="group" aria-label={t.stopCount(stopCount)}>
        {STOP_COUNTS.map((count) => (
          <button
            key={count}
            type="button"
            className={`pill${stopCount === count ? ' is-on' : ''}`}
            aria-pressed={stopCount === count}
            onClick={() => setStopCount(count)}
          >
            {t.stopCount(count)}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-maps btn-block" onClick={generate}>
        {t.generateRoute}
      </button>
      {message && <p className="form-error">{message}</p>}
    </section>
  )
}
