import { useMemo, useState } from 'react'
import type { Farm } from '../types'
import {
  findPueblo,
  puertoRicoMapSize,
  puertoRicoMunicipioPaths,
} from '../lib/pueblos'
import { fold } from '../lib/text'
import { useI18n } from '../lib/i18n'

interface PuertoRicoMapProps {
  farms: Farm[]
  visitedTowns: string[]
  onSelectTown: (name: string) => void
  onAddFarmTown: (name: string) => void
}

export function PuertoRicoMap({
  farms,
  visitedTowns,
  onSelectTown,
  onAddFarmTown,
}: PuertoRicoMapProps) {
  const { t } = useI18n()
  const [active, setActive] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const pad = 18
  const size = puertoRicoMapSize(720, pad)
  const shapes = useMemo(() => puertoRicoMunicipioPaths(size.width, size.height, pad), [size.height, size.width])
  const farmCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const farm of farms) {
      const key = fold(farm.municipality)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return counts
  }, [farms])
  const visitedSet = useMemo(() => new Set(visitedTowns.map((name) => fold(name))), [visitedTowns])
  const focusName = hover ?? active
  const focus = shapes.find((shape) => shape.name === focusName) ?? null
  const focusCount = focus ? (farmCounts.get(fold(focus.name)) ?? 0) : 0
  const focusVisited = focus ? visitedSet.has(fold(focus.name)) : false
  const focusRegion = focus ? (findPueblo(focus.name)?.region ?? '') : ''

  function townStatus(name: string): 'visited' | 'farm' | 'empty' {
    const key = fold(name)
    if (visitedSet.has(key)) return 'visited'
    if ((farmCounts.get(key) ?? 0) > 0) return 'farm'
    return 'empty'
  }

  function handleTown(name: string) {
    setActive(name)
    const count = farmCounts.get(fold(name)) ?? 0
    if (count > 0) onSelectTown(name)
    else onAddFarmTown(name)
  }

  return (
    <div className="pr-map-wrap">
      <svg
        className="pr-map"
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={t.pueblosMapLabel}
      >
        {shapes.map((shape) => {
          const status = townStatus(shape.name)
          const selected = active === shape.name || hover === shape.name
          return (
            <path
              key={shape.name}
              d={shape.path}
              className={`pr-muni is-${status}${selected ? ' is-focus' : ''}`}
              fillRule="evenodd"
              onMouseEnter={() => setHover(shape.name)}
              onMouseLeave={() => setHover((current) => (current === shape.name ? null : current))}
              onFocus={() => setHover(shape.name)}
              onBlur={() => setHover((current) => (current === shape.name ? null : current))}
              onClick={() => handleTown(shape.name)}
              tabIndex={0}
              role="button"
              aria-label={shape.name}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  handleTown(shape.name)
                }
              }}
            >
              <title>{shape.name}</title>
            </path>
          )
        })}
      </svg>
      {focus && (
        <div
          className="pr-map-tooltip"
          style={{
            left: `${(focus.centroid.x / size.width) * 100}%`,
            top: `${(focus.centroid.y / size.height) * 100}%`,
          }}
        >
          <strong>{focus.name}</strong>
          <span>
            {focusRegion}
            {focusVisited ? ` · ${t.pueblosVisited}` : ''}
          </span>
          <span>
            {focusCount > 0 ? t.pueblosFarmCount(focusCount) : t.pueblosNoFarms}
          </span>
        </div>
      )}
      <div className="pr-map-legend">
        <span>
          <i className="pr-swatch is-visited" /> {t.pueblosVisited}
        </span>
        <span>
          <i className="pr-swatch has-farm" /> {t.pueblosWithFarms}
        </span>
        <span>
          <i className="pr-swatch is-empty" /> {t.pueblosOpen}
        </span>
      </div>
      {active && (
        <p className="pr-map-caption">
          <strong>{active}</strong>
          {(farmCounts.get(fold(active)) ?? 0) > 0
            ? ` · ${t.pueblosFarmCount(farmCounts.get(fold(active)) ?? 0)}`
            : ` · ${t.pueblosNoFarms}`}
        </p>
      )}
    </div>
  )
}
