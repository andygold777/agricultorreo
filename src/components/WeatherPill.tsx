import type { Farm } from '../types'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'
import { useFarmWeather, weatherCondition, weatherGuidance, weatherIcon } from '../utils/weather'

export function WeatherPill({ farm, compact = false }: { farm: Farm; compact?: boolean }) {
  const { lang, t } = useI18n()
  const weather = useFarmWeather(farm.lat, farm.lng)
  if (!weather) return null
  const mountain = farm.region === 'Centro' || farm.specialties.some((item) => /café|cafe|montaña|montana/i.test(item))
  const Glyph = weatherIcon(weather.weatherCode)

  return (
    <div className={`weather-pill${compact ? ' is-compact' : ''}`}>
      <Icon icon={Glyph} size={compact ? 14 : 16} />
      <strong>{weather.temperatureF}°F</strong>
      <span>{weatherCondition(weather.weatherCode, lang)}</span>
      {!compact && (
        <>
          <span>{t.weatherWind(weather.windMph)}</span>
          <span>{t.weatherHumidity(weather.humidity)}</span>
        </>
      )}
      <em>{weatherGuidance(weather, lang, mountain)}</em>
    </div>
  )
}
