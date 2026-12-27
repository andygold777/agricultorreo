import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Farm, Lang } from '../types'
import { autocompleteExplore, type CatalogSuggestion, type LocationFocus, type PlaceSuggestion } from '../lib/placeSearch'
import { useI18n } from '../lib/i18n'
import { Navigation } from './icons'

interface PlaceSearchProps {
  query: string
  farms: Farm[]
  locating: boolean
  locationFocus: LocationFocus | null
  onQuery: (value: string) => void
  onPickPlace: (focus: LocationFocus) => void
  onPickCatalog: (item: CatalogSuggestion) => void
  onSubmit: () => void
  onClearLocation: () => void
  onNearMe: () => void
}

export function PlaceSearch({
  query,
  farms,
  locating,
  locationFocus,
  onQuery,
  onPickPlace,
  onPickCatalog,
  onSubmit,
  onClearLocation,
  onNearMe,
}: PlaceSearchProps) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const suggestions = useMemo(() => autocompleteExplore(query, farms, lang as Lang), [farms, lang, query])
  const showMenu = open && query.trim().length > 0 && (suggestions.places.length > 0 || suggestions.catalog.length > 0)

  return (
    <div className="place-search">
      <label className="search-wrap top-search">
        <span className="sr-only">{t.searchPlaceholder}</span>
        <span className="search-icon" aria-hidden="true">
          <Search size={16} strokeWidth={1.5} />
        </span>
        <input
          type="search"
          value={query}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          onChange={(event) => {
            onQuery(event.target.value)
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onSubmit()
              setOpen(false)
            }
            if (event.key === 'Escape') setOpen(false)
          }}
          placeholder={t.searchPlaceholder}
        />
        <button type="button" className="search-near" onClick={onNearMe} disabled={locating}>
          {locating ? t.locating : (
            <>
              <Navigation size={14} strokeWidth={1.5} aria-hidden="true" /> {t.nearMe}
            </>
          )}
        </button>
      </label>
      {locationFocus && (
        <button type="button" className="location-chip" onClick={onClearLocation}>
          {t.searchingNear(locationFocus.name)} ×
        </button>
      )}
      {showMenu && (
        <div className="place-search-menu" role="listbox" aria-label={t.searchPlaceholder}>
          {suggestions.places.length > 0 && (
            <div className="place-search-group">
              <p>{t.searchPlacesGroup}</p>
              {suggestions.places.map((place: PlaceSuggestion) => (
                <button
                  key={place.id}
                  type="button"
                  className="place-search-option"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onPickPlace(place.focus)
                    setOpen(false)
                  }}
                >
                  <strong>
                    {place.name} · {place.regionLabel}
                  </strong>
                  <span>
                    {place.kind === 'pueblo' ? t.searchPlaceHint : t.searchFlyHint}
                  </span>
                </button>
              ))}
            </div>
          )}
          {suggestions.catalog.length > 0 && (
            <div className="place-search-group">
              <p>{t.searchCatalogGroup}</p>
              {suggestions.catalog.map((item) => (
                <button
                  key={`${item.kind}:${item.id}`}
                  type="button"
                  className="place-search-option"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    onPickCatalog(item)
                    setOpen(false)
                  }}
                >
                  <strong>{item.name}</strong>
                  <span>
                    {item.municipality} ·{' '}
                    {item.kind === 'farm'
                      ? t.searchKindFarm
                      : item.kind === 'market'
                        ? t.searchKindMarket
                        : t.searchKindPescaderia}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
