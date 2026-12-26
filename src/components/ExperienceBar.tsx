import type { ConsumerChip } from '../types'
import { useI18n } from '../lib/i18n'
import { CONSUMER_ICONS, Icon, SlidersHorizontal } from './icons'

const CONSUMER_CHIPS: ConsumerChip[] = [
  'todo',
  'cafe-cacao',
  'animales',
  'cosecha',
  'flores',
  'almuerzo',
]

interface ExperienceBarProps {
  consumer: ConsumerChip
  filtersOpen: boolean
  activeFilterCount: number
  onConsumer: (value: ConsumerChip) => void
  onToggleFilters: () => void
}

export function ExperienceBar({
  consumer,
  filtersOpen,
  activeFilterCount,
  onConsumer,
  onToggleFilters,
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
        <button
          type="button"
          className={`experience-chip is-staple staple-launch${consumer === 'compra-semana' ? ' is-on' : ''}`}
          aria-pressed={consumer === 'compra-semana'}
          onClick={() => onConsumer(consumer === 'compra-semana' ? 'todo' : 'compra-semana')}
        >
          <Icon icon={CONSUMER_ICONS['compra-semana']} size={14} />
          {consumerLabel('compra-semana')}
        </button>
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
    </section>
  )
}
