import type { ConsumerChip } from '../types'
import { useI18n } from '../lib/i18n'
import { CONSUMER_ICONS, Icon, SlidersHorizontal } from './icons'

const CONSUMER_CHIPS: ConsumerChip[] = [
  'todo',
  'animales',
  'cafe-cacao',
  'cosecha',
  'almuerzo',
  'flores',
  'tours',
  'compra',
]

interface ExperienceBarProps {
  consumer: ConsumerChip
  resultCount: number
  filtersOpen: boolean
  activeFilterCount: number
  onConsumer: (value: ConsumerChip) => void
  onToggleFilters: () => void
  onClear: () => void
  bestWeatherOnly?: boolean
  onBestWeather?: () => void
}

export function ExperienceBar({
  consumer,
  resultCount,
  filtersOpen,
  activeFilterCount,
  onConsumer,
  onToggleFilters,
  onClear,
  bestWeatherOnly = false,
  onBestWeather,
}: ExperienceBarProps) {
  const { t, consumerLabel } = useI18n()

  return (
    <section className="experience-bar" aria-label={t.experiences}>
      <div className="experience-tools">
        <button
          type="button"
          className={`filter-launch${filtersOpen || activeFilterCount > 0 ? ' is-on' : ''}`}
          onClick={onToggleFilters}
          aria-expanded={filtersOpen}
        >
          <Icon icon={SlidersHorizontal} size={14} />
          {t.filters}
          {activeFilterCount > 0 ? ` · ${activeFilterCount}` : ''}
        </button>
        {onBestWeather && (
          <button
            type="button"
            className={`season-pill best-weather-pill${bestWeatherOnly ? ' is-on' : ''}`}
            aria-pressed={bestWeatherOnly}
            onClick={onBestWeather}
          >
            {t.bestWeather}
          </button>
        )}
        {(consumer !== 'todo' || activeFilterCount > 0) && (
          <button type="button" className="text-link experience-clear" onClick={onClear}>
            {t.clearFilters}
          </button>
        )}
      </div>
      <div className="experience-scroll">
        {CONSUMER_CHIPS.map((chip) => {
          const selected = consumer === chip
          return (
            <button
              key={chip}
              type="button"
              className={`experience-chip${selected ? ' is-on' : ''}`}
              aria-pressed={selected}
              onClick={() => onConsumer(chip)}
            >
              <Icon icon={CONSUMER_ICONS[chip]} size={14} />
              {consumerLabel(chip)}
            </button>
          )
        })}
      </div>
      <span className="sr-only">{t.farmsReady(resultCount)}</span>
    </section>
  )
}
