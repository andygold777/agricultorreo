import type { Farm, FarmerLiveStatus } from '../types'
import { useI18n } from '../lib/i18n'
import { farmOpenStatus, openStatusLabel } from '../utils/openStatus'
import { useFarmWeather, weatherCondition, weatherGuidance } from '../utils/weather'

export function TelemetryBar({
  farm,
  liveStatus,
}: {
  farm: Farm
  liveStatus?: FarmerLiveStatus | null
}) {
  const { lang } = useI18n()
  const status = farmOpenStatus(farm, new Date(), liveStatus)
  const weather = useFarmWeather(farm.lat, farm.lng)
  const mountain = farm.region === 'Centro' || farm.specialties.some((item) => /café|cafe|montaña|montana/i.test(item))

  return (
    <div className={`telemetry-bar is-${status.kind}`}>
      <i aria-hidden="true" />
      <strong>{openStatusLabel(status.kind, lang)}</strong>
      {weather && (
        <span>
          {weather.temperatureF}°F {weatherCondition(weather.weatherCode, lang)}
          {weatherGuidance(weather, lang, mountain) ? ` · ${weatherGuidance(weather, lang, mountain)}` : ''}
        </span>
      )}
    </div>
  )
}
