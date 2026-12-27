import type { Pescaderia } from '../types'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'
import { Fish } from 'lucide-react'

interface PescaderiaCardProps {
  item: Pescaderia
  inRoute: boolean
  placeNote?: string
  onOpen: () => void
  onToggleRoute: () => void
}

export function PescaderiaCard({ item, inRoute, placeNote, onOpen, onToggleRoute }: PescaderiaCardProps) {
  const { t, lang } = useI18n()
  return (
    <article className="farm-card pescaderia-card">
      <button type="button" className="farm-card-main" onClick={onOpen}>
        <p className="pescaderia-kicker">
          <Icon icon={Fish} size={14} /> {t.pescaderiaKicker}
        </p>
        <h3>{item.name}</h3>
        <p className="farm-place">
          {item.municipality} · {item.region}
          {placeNote ? ` · ${placeNote}` : ''}
        </p>
        <p className="farm-card-blurb">{lang === 'en' ? item.scheduleTextEn : item.scheduleText}</p>
        <div className="tag-row">
          {item.products.slice(0, 4).map((product) => (
            <span key={product} className="staple-tag">
              {product}
            </span>
          ))}
        </div>
      </button>
      <button type="button" className={`route-toggle${inRoute ? ' is-on' : ''}`} onClick={onToggleRoute}>
        {inRoute ? t.inRoute : t.addToRouteShort}
      </button>
    </article>
  )
}
