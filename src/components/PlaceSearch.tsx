import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { Farm, Lang } from '../types'
import { autocompleteExplore, type CatalogSuggestion, type LocationFocus, type PlaceSuggestion } from '../lib/placeSearch'
import {
  QUICK_BUY_PRODUCE,
  produceLabel,
  queryHasProduce,
  suggestProduce,
  type ProduceId,
} from '../lib/produceSearch'
import { useI18n } from '../lib/i18n'
import { Navigation } from './icons'

interface PlaceSearchProps {
  query: string
  farms: Farm[]
  locating: boolean
  locationFocus: LocationFocus | null
  showBuyChips: boolean
  onQuery: (value: string) => void
  onPickPlace: (focus: LocationFocus) => void
  onPickCatalog: (item: CatalogSuggestion) => void
  onPickProduce: (id: ProduceId) => void
  onSubmit: () => void
  onClearLocation: () => void
  onNearMe: () => void
}

export function PlaceSearch({
  query,
  farms,
  locating,
  locationFocus,
  showBuyChips,
  onQuery,
  onPickPlace,
  onPickCatalog,
  onPickProduce,
  onSubmit,
  onClearLocation,
  onNearMe,
}: PlaceSearchProps) {
  const { t, lang } = useI18n()
  const [open, setOpen] = useState(false)
  const suggestions = useMemo(() => autocompleteExplore(query, farms, lang as Lang), [farms, lang, query])
  const produceSuggestions = useMemo(() => suggestProduce(query, lang as Lang), [lang, query])
  const showProduce = open && (query.trim().length === 0 || queryHasProduce(query) || produceSuggestions.length > 0)
  const showMenu =
    open &&
    (showProduce ||
      (query.trim().length > 0 && (suggestions.places.length > 0 || suggestions.catalog.length > 0)))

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
        {query && (
          <button
            type="button"
            className="search-clear"
            aria-label={t.clearSearch}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              onQuery('')
              setOpen(false)
            }}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        )}
        <button type="button" className="search-near" onClick={onNearMe} disabled={locating} aria-label={t.nearMe}>
          {locating ? t.locating : (
            <>
              <Navigation size={14} strokeWidth={1.5} aria-hidden="true" />
              <span className="search-near-full">{t.nearMe}</span>
              <span className="search-near-short">{t.nearShort}</span>
            </>
          )}
        </button>
      </label>
      {showBuyChips && (
        <div className="produce-buy-chips" aria-label={t.searchProduceGroup}>
          {QUICK_BUY_PRODUCE.map((id) => (
            <button key={id} type="button" className="produce-buy-chip" onClick={() => onPickProduce(id)}>
              {produceLabel(id, lang as Lang)}
            </button>
          ))}
        </div>
      )}
      {locationFocus && (
        <button type="button" className="location-chip" onClick={onClearLocation}>
          {t.searchingNear(locationFocus.name)} ×
        </button>
      )}
      {showMenu && (
        <div className="place-search-menu" role="listbox" aria-label={t.searchPlaceholder}>
          {showProduce && (
            <div className="place-search-group">
              <p>{t.searchProduceGroup}</p>
              <div className="produce-buy-chips is-menu">
                {QUICK_BUY_PRODUCE.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="produce-buy-chip"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onPickProduce(id)
                      setOpen(false)
                    }}
                  >
                    {produceLabel(id, lang as Lang)}
                  </button>
                ))}
              </div>
              {query.trim() &&
                produceSuggestions.map((concept) => (
                  <button
                    key={concept.id}
                    type="button"
                    className="place-search-option"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onPickProduce(concept.id)
                      setOpen(false)
                    }}
                  >
                    <strong>{lang === 'en' ? concept.labelEn : concept.labelEs}</strong>
                    <span>{t.produceBuyHint}</span>
                  </button>
                ))}
            </div>
          )}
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
                  <span>{place.kind === 'pueblo' ? t.searchPlaceHint : t.searchFlyHint}</span>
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
