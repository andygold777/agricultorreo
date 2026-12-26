import type { Farm, FarmerLiveStatus } from '../types'
import { farmOpenStatus, openStatusLabel } from '../utils/openStatus'
import {
  formatHourlySlot,
  useFarmForecast,
  useFarmWeather,
  weatherCondition,
  weatherIcon,
} from '../utils/weather'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'

export function FarmTodayCard({
  farm,
  liveStatus,
}: {
  farm: Farm
  liveStatus?: FarmerLiveStatus | null
}) {
  const { lang, t } = useI18n()
  const status = farmOpenStatus(farm, new Date(), liveStatus)
  const weather = useFarmWeather(farm.lat, farm.lng)
  const forecast = useFarmForecast(farm.lat, farm.lng)
  const Glyph = weather ? weatherIcon(weather.weatherCode) : null

  return (
    <section className="farm-today-card" aria-label={t.todayAtFarm}>
      <p className="eyebrow">{t.todayAtFarm}</p>
      <div className="farm-today-row">
        <div className={`open-status is-${status.kind}`}>
          <i aria-hidden="true" />
          <strong>{openStatusLabel(status.kind, lang)}</strong>
          <span>{farm.hours && farm.hours !== farm.reservationNote ? farm.hours : t.hoursFallback}</span>
        </div>
        {weather && Glyph && (
          <div className="farm-today-weather">
            <Icon icon={Glyph} size={16} />
            <strong>{weather.temperatureF}°F</strong>
            <span>{weatherCondition(weather.weatherCode, lang)}</span>
          </div>
        )}
      </div>
      {forecast && forecast.slots.length > 0 && (
        <div className="farm-today-hours">
          {forecast.slots.slice(0, 3).map((slot, index) => {
            const SlotGlyph = weatherIcon(slot.weatherCode)
            return (
              <span key={`${slot.label}-${index}`} className="hourly-slot">
                <Icon icon={SlotGlyph} size={14} />
                {formatHourlySlot(slot, lang, index)}
              </span>
            )
          })}
        </div>
      )}
    </section>
  )
}
