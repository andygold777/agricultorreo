import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import type { Farm, ShoppingItem, UserOrigin } from '../types'
import { formatMiles } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { multiStopDirectionsUrl, wazeDirectionsUrl } from '../lib/maps'
import { shoppingItemLabel } from '../lib/products'
import { routeSummary, suggestNextStops } from '../lib/smartRoutes'
import { SmartRouteBuilder } from './SmartRouteBuilder'

interface RoutePanelProps {
  farms: Farm[]
  allFarms: Farm[]
  origin: UserOrigin | null
  shoppingItems: ShoppingItem[]
  startFromCurrentLocation: boolean
  shareMessage: string
  optimizeMessage: string
  onClose: () => void
  onMove: (index: number, direction: -1 | 1) => void
  onRemove: (id: string) => void
  onOptimize: () => void
  onClear: () => void
  onToggleStart: (value: boolean) => void
  onShare: () => void
  onShareStory: () => void
  storyPreviewUrl: string
  onOpenFarm: (id: string) => void
  onAddStop: (id: string, insertIndex: number) => void
  onGenerate: (farmIds: string[]) => void
  onPlanDay: () => void
  onToggleShoppingItem: (id: string) => void
  onAddShoppingItem: (label: string) => void
  onRemoveShoppingItem: (id: string) => void
  embedded?: boolean
  onSeeMap?: () => void
}

export function RoutePanel({
  farms,
  allFarms,
  origin,
  shoppingItems,
  startFromCurrentLocation,
  shareMessage,
  optimizeMessage,
  onClose,
  onMove,
  onRemove,
  onOptimize,
  onClear,
  onToggleStart,
  onShare,
  onShareStory,
  storyPreviewUrl,
  onOpenFarm,
  onAddStop,
  onGenerate,
  onPlanDay,
  onToggleShoppingItem,
  onAddShoppingItem,
  onRemoveShoppingItem,
  embedded = false,
  onSeeMap,
}: RoutePanelProps) {
  const { t } = useI18n()
  const summary = routeSummary(farms)
  const mapsUrl = multiStopDirectionsUrl(farms, startFromCurrentLocation)
  const [draft, setDraft] = useState('')
  const bodyRef = useRef<HTMLDivElement>(null)
  const packedCount = shoppingItems.filter((item) => item.checked).length

  const routeKey = farms.map((farm) => farm.id).join(',')

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [optimizeMessage, routeKey])
  const nextStops = useMemo(
    () => suggestNextStops(farms, allFarms, 3),
    [farms, allFarms],
  )

  function handleAdd(event: FormEvent) {
    event.preventDefault()
    const label = draft.trim()
    if (!label) return
    onAddShoppingItem(label)
    setDraft('')
  }

  return (
    <aside className={`route-panel${embedded ? ' is-embedded' : ''}`} aria-labelledby="route-title">
      <div className="detail-head">
        <div>
          <p className="eyebrow">{t.routeEyebrow}</p>
          <h2 id="route-title">{t.routeTitle}</h2>
          <p className="farm-place">
            {farms.length === 0
              ? t.routeEmptyLead
              : t.routeStops(farms.length, formatMiles(summary.miles), summary.minutes)}
          </p>
        </div>
        {!embedded && (
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        )}
      </div>

      <ul className="route-steps">
        <li>{t.routeStep1}</li>
        <li>{t.routeStep2}</li>
        <li>{t.routeStep3}</li>
      </ul>

      <div className="route-panel-body" ref={bodyRef}>
      {optimizeMessage && <p className="optimize-toast">{optimizeMessage}</p>}

      {farms.length === 0 ? (
        <p className="empty-route">{t.routeEmpty}</p>
      ) : (
        <ol className="route-stops">
          {farms.map((farm, index) => (
            <li key={farm.id}>
              <button type="button" className="stop-main" onClick={() => onOpenFarm(farm.id)}>
                <span className="stop-num">{index + 1}</span>
                <span>
                  <strong>{farm.name}</strong>
                  <small>
                    {farm.municipality} · {farm.region}
                  </small>
                </span>
              </button>
              <div className="stop-actions">
                <button
                  type="button"
                  onClick={() => onMove(index, -1)}
                  disabled={index === 0}
                  aria-label={`Subir ${farm.name}`}
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => onMove(index, 1)}
                  disabled={index === farms.length - 1}
                  aria-label={`Bajar ${farm.name}`}
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(farm.id)}
                  aria-label={`Quitar ${farm.name}`}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}

      {farms.length > 0 && nextStops.length > 0 && (
        <section className="next-stops" aria-labelledby="next-stops-title">
          <h3 id="next-stops-title">{t.alongWay}</h3>
          <p>{t.alongWayLead}</p>
          <ul>
            {nextStops.map((suggestion) => (
              <li key={suggestion.farm.id}>
                <button
                  type="button"
                  className="next-stop-main"
                  onClick={() => onOpenFarm(suggestion.farm.id)}
                >
                  <strong>{suggestion.farm.name}</strong>
                  <small>
                    {suggestion.farm.municipality} ·{' '}
                    {t.detour(suggestion.extraMiles.toFixed(1) + ' mi', suggestion.extraMinutes)}
                  </small>
                </button>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => onAddStop(suggestion.farm.id, suggestion.insertIndex)}
                >
                  {t.addStop}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!embedded && (
        <button type="button" className="btn btn-soft btn-block plan-launch" onClick={onPlanDay}>
          {t.planDay}
        </button>
      )}
      <SmartRouteBuilder farms={allFarms} origin={origin} onGenerate={onGenerate} />

      <section className="shopping-list" aria-labelledby="shopping-title">
        <div className="shopping-head">
          <h3 id="shopping-title">{t.shoppingTitle}</h3>
          <p>
            {shoppingItems.length === 0
              ? t.shoppingEmpty
              : t.shoppingCount(packedCount, shoppingItems.length)}
          </p>
        </div>

        <form className="shopping-add" onSubmit={handleAdd}>
          <label className="sr-only" htmlFor="shopping-draft">
            {t.shoppingTitle}
          </label>
          <input
            id="shopping-draft"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t.shoppingPlaceholder}
          />
          <button type="submit" className="btn btn-soft">
            {t.addItem}
          </button>
        </form>

        {shoppingItems.length > 0 && (
          <ul className="shopping-items">
            {shoppingItems.map((item) => (
              <li key={item.id} className={item.checked ? 'is-checked' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleShoppingItem(item.id)}
                  />
                  <span>{shoppingItemLabel(item)}</span>
                </label>
                {item.custom && (
                  <button
                    type="button"
                    onClick={() => onRemoveShoppingItem(item.id)}
                    aria-label={`Quitar ${item.label}`}
                  >
                    ×
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <label className="start-toggle">
        <input
          type="checkbox"
          checked={startFromCurrentLocation}
          onChange={(event) => onToggleStart(event.target.checked)}
        />
        <span>{t.startGps}</span>
      </label>

      <div className="route-tools">
        <button type="button" className="btn btn-soft" onClick={onOptimize} disabled={farms.length < 3}>
          {t.optimize}
        </button>
        <button type="button" className="btn btn-maps" onClick={onShare} disabled={farms.length === 0}>
          {t.sharePlan}
        </button>
        <button type="button" className="btn btn-maps" onClick={onShareStory} disabled={farms.length === 0}>
          {t.shareRouteStory}
        </button>
        <button type="button" className="btn btn-soft" onClick={onClear} disabled={farms.length === 0}>
          {t.clear}
        </button>
      </div>

      {shareMessage && <p className="share-msg">{shareMessage}</p>}
      {storyPreviewUrl && (
        <img src={storyPreviewUrl} alt={t.storyPreview} className="story-preview-image story-preview-route" />
      )}
      </div>

      {farms.length > 0 ? (
        <div className="route-open-actions">
          <a className="btn btn-maps btn-block" href={mapsUrl} target="_blank" rel="noreferrer">
            {t.openMaps}
          </a>
          <a className="btn btn-soft btn-block" href={wazeDirectionsUrl(farms[0])} target="_blank" rel="noreferrer">
            {t.waze}
          </a>
          {onSeeMap && (
            <button type="button" className="btn btn-soft btn-block" onClick={onSeeMap}>
              {t.seeOnMap}
            </button>
          )}
        </div>
      ) : (
        <button type="button" className="btn btn-maps btn-block" disabled>
          {t.openMaps}
        </button>
      )}
    </aside>
  )
}
