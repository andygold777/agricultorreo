import type { Farm } from '../types'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'
import {
  forecastGuidance,
  formatHourlySlot,
  useFarmForecast,
  weatherIcon,
} from '../utils/weather'

export function HourlyForecast({ farm }: { farm: Farm }) {
  const { lang, t } = useI18n()
  const forecast = useFarmForecast(farm.lat, farm.lng)
  if (!forecast || forecast.slots.length === 0) return null

  return (
    <section className="hourly-forecast" aria-label={t.hourlyForecast}>
      <p className="eyebrow">{t.hourlyForecast}</p>
      <div className="hourly-slots">
        {forecast.slots.map((slot, index) => {
          const Glyph = weatherIcon(slot.weatherCode)
          return (
            <span key={`${slot.label}-${index}`} className="hourly-slot">
              <Icon icon={Glyph} size={14} />
              {formatHourlySlot(slot, lang, index)}
            </span>
          )
        })}
      </div>
      <em>{forecastGuidance(forecast, lang)}</em>
    </section>
  )
}
