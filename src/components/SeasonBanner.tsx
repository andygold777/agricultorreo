import { currentSeason, seasonItemLabel, type SeasonItemId } from '../lib/season'
import { useI18n } from '../lib/i18n'
import { Icon, SEASON_ICONS } from './icons'

interface SeasonBannerProps {
  active: SeasonItemId | 'all' | null
  compact?: boolean
  onPick: (item: SeasonItemId | 'all' | null) => void
}

export function SeasonBanner({ active, compact = false, onPick }: SeasonBannerProps) {
  const { lang, t } = useI18n()
  const season = currentSeason()
  const title = lang === 'en' ? season.titleEn : season.titleEs
  const lead = season.items.map((item) => seasonItemLabel(item, lang)).join(' · ')

  return (
    <section className={`season-banner${compact ? ' is-compact' : ''}${active ? ' is-on' : ''}`} aria-label={title}>
      {compact ? (
        <div className="season-strip-head">
          <span className="season-kicker">{title}</span>
          {active && (
            <button type="button" className="text-link" onClick={() => onPick(null)}>
              {t.clearNow}
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          className={`season-banner-main${active === 'all' ? ' is-on' : ''}`}
          aria-pressed={active === 'all'}
          onClick={() => onPick(active === 'all' ? null : 'all')}
        >
          <span className="season-kicker">{title}</span>
          <span className="season-lead">{lead}</span>
          <span className="season-action">{active ? t.seasonShowing : t.seasonTap}</span>
        </button>
      )}
      <div className="season-pills">
        {season.items.map((item) => {
          const selected = active === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`season-pill${selected ? ' is-on' : ''}`}
              aria-pressed={selected}
              onClick={() => onPick(selected ? null : item.id)}
            >
              <Icon icon={SEASON_ICONS[item.id]} size={13} />
              {seasonItemLabel(item, lang)}
            </button>
          )
        })}
      </div>
    </section>
  )
}
