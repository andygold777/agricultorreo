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
        <button
          type="button"
          className={`experience-chip is-market staple-launch${consumer === 'mercados-hoy' ? ' is-on' : ''}`}
          aria-pressed={consumer === 'mercados-hoy'}
          onClick={() => onConsumer(consumer === 'mercados-hoy' ? 'todo' : 'mercados-hoy')}
        >
          <Icon icon={CONSUMER_ICONS['mercados-hoy']} size={14} />
          {consumerLabel('mercados-hoy')}
        </button>
        <button
          type="button"
          className={`experience-chip is-fish staple-launch${consumer === 'pescaderias' ? ' is-on' : ''}`}
          aria-pressed={consumer === 'pescaderias'}
          onClick={() => onConsumer(consumer === 'pescaderias' ? 'todo' : 'pescaderias')}
        >
          <Icon icon={CONSUMER_ICONS.pescaderias} size={14} />
          {consumerLabel('pescaderias')}
        </button>
        <button
          type="button"
          className={`experience-chip is-stay staple-launch${consumer === 'quedarse' ? ' is-on' : ''}`}
          aria-pressed={consumer === 'quedarse'}
          onClick={() => onConsumer(consumer === 'quedarse' ? 'todo' : 'quedarse')}
        >
          <Icon icon={CONSUMER_ICONS.quedarse} size={14} />
          {consumerLabel('quedarse')}
        </button>
        <button
          type="button"
          className={`experience-chip is-surplus staple-launch${consumer === 'excedente' ? ' is-on' : ''}`}
          aria-pressed={consumer === 'excedente'}
          onClick={() => onConsumer(consumer === 'excedente' ? 'todo' : 'excedente')}
        >
          <Icon icon={CONSUMER_ICONS.excedente} size={14} />
          {consumerLabel('excedente')}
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
