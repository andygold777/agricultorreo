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

const QUICK_MODES: ConsumerChip[] = ['compra-semana', 'mercados-hoy', 'pescaderias', 'quedarse', 'excedente']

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
  const shortLabel: Record<string, string> = {
    'compra-semana': t.chipCompra,
    'mercados-hoy': t.chipMercados,
    pescaderias: t.chipPescaderias,
    quedarse: t.chipDormir,
    excedente: t.chipExcedente,
  }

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
          {activeFilterCount > 0 ? <span className="filter-count">{activeFilterCount}</span> : null}
        </button>
        {QUICK_MODES.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`experience-chip staple-launch${chip === 'compra-semana' ? ' is-staple' : ''}${chip === 'mercados-hoy' ? ' is-market' : ''}${chip === 'pescaderias' ? ' is-fish' : ''}${chip === 'quedarse' ? ' is-stay' : ''}${chip === 'excedente' ? ' is-surplus' : ''}${consumer === chip ? ' is-on' : ''}`}
            aria-pressed={consumer === chip}
            onClick={() => onConsumer(consumer === chip ? 'todo' : chip)}
          >
            <Icon icon={CONSUMER_ICONS[chip]} size={14} />
            <span className="chip-label-full">{consumerLabel(chip)}</span>
            <span className="chip-label-short">{shortLabel[chip]}</span>
          </button>
        ))}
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
