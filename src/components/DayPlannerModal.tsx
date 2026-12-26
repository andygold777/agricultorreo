import { useMemo, useState } from 'react'
import type { Farm, UserOrigin } from '../types'
import {
  buildDayPlan,
  DAY_TIMES,
  DAY_VIBES,
  formatClock,
  type DayDepartTime,
  type DayDuration,
  type DayStartId,
  type DayStopRole,
  type DayVibe,
} from '../lib/dayPlanner'
import { formatMiles } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { itineraryDirectionsUrl } from '../lib/maps'

interface DayPlannerModalProps {
  farms: Farm[]
  origin: UserOrigin | null
  embedded?: boolean
  onClose: () => void
  onLoadRoute: (farmIds: string[]) => void
  onNeedGps: () => void
}

const STARTS: DayStartId[] = ['gps', 'san-juan', 'ponce', 'mayaguez', 'fajardo', 'arecibo']

export function DayPlannerModal({
  farms,
  origin,
  embedded = false,
  onClose,
  onLoadRoute,
  onNeedGps,
}: DayPlannerModalProps) {
  const { t } = useI18n()
  const [startId, setStartId] = useState<DayStartId>(origin ? 'gps' : 'san-juan')
  const [departTime, setDepartTime] = useState<DayDepartTime>('09:00')
  const [vibe, setVibe] = useState<DayVibe>('todo')
  const [duration, setDuration] = useState<DayDuration>('half')
  const [generated, setGenerated] = useState(false)

  const startLabels: Record<DayStartId, string> = {
    gps: t.planStartGps,
    'san-juan': 'San Juan',
    ponce: 'Ponce',
    mayaguez: 'Mayagüez',
    fajardo: 'Fajardo',
    arecibo: 'Arecibo',
  }
  const vibeLabels: Record<DayVibe, string> = {
    familia: t.planVibeFamily,
    foodies: t.planVibeFoodies,
    cafe: t.planVibeCoffee,
    compra: t.planVibeShop,
    todo: t.planVibeAll,
  }
  const roleLabels: Record<DayStopRole, string> = {
    cafe: t.planRoleCafe,
    animals: t.planRoleAnimals,
    lunch: t.planRoleLunch,
    shop: t.planRoleShop,
    harvest: t.planRoleHarvest,
    visit: t.planRoleVisit,
  }

  const plan = useMemo(() => {
    if (!generated) return null
    return buildDayPlan({ farms, startId, origin, departTime, vibe, duration })
  }, [generated, farms, startId, origin, departTime, vibe, duration])

  function generate() {
    if (startId === 'gps' && !origin) onNeedGps()
    setGenerated(true)
  }

  const body = (
      <div
        className={embedded ? 'mode-page planner-page' : 'modal planner-modal'}
        role={embedded ? undefined : 'dialog'}
        aria-labelledby="planner-title"
        onClick={embedded ? undefined : (event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.planEyebrow}</p>
            <h2 id="planner-title">{t.planTitle}</h2>
            <p className="farm-place">{t.planLead}</p>
          </div>
          {!embedded && (
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
              ×
            </button>
          )}
        </div>

        <div className="planner-fields">
          <fieldset>
            <legend>{t.planStart}</legend>
            <div className="smart-vibes">
              {STARTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`pill${startId === item ? ' is-on' : ''}`}
                  aria-pressed={startId === item}
                  onClick={() => {
                    setStartId(item)
                    setGenerated(false)
                  }}
                >
                  {startLabels[item]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t.planDepart}</legend>
            <div className="smart-vibes">
              {DAY_TIMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`pill${departTime === item ? ' is-on' : ''}`}
                  aria-pressed={departTime === item}
                  onClick={() => {
                    setDepartTime(item)
                    setGenerated(false)
                  }}
                >
                  {formatClock(
                    Number(item.slice(0, 2)) * 60 + Number(item.slice(3, 5)),
                  )}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t.planVibe}</legend>
            <div className="smart-vibes">
              {DAY_VIBES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`pill${vibe === item ? ' is-on' : ''}`}
                  aria-pressed={vibe === item}
                  onClick={() => {
                    setVibe(item)
                    setGenerated(false)
                  }}
                >
                  {vibeLabels[item]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>{t.planDuration}</legend>
            <div className="smart-vibes">
              <button
                type="button"
                className={`pill${duration === 'half' ? ' is-on' : ''}`}
                aria-pressed={duration === 'half'}
                onClick={() => {
                  setDuration('half')
                  setGenerated(false)
                }}
              >
                {t.planHalf}
              </button>
              <button
                type="button"
                className={`pill${duration === 'full' ? ' is-on' : ''}`}
                aria-pressed={duration === 'full'}
                onClick={() => {
                  setDuration('full')
                  setGenerated(false)
                }}
              >
                {t.planFull}
              </button>
            </div>
          </fieldset>
        </div>

        <button type="button" className="btn btn-maps btn-block" onClick={generate}>
          {t.planGenerate}
        </button>

        {generated && !plan && <p className="form-error">{t.planEmpty}</p>}

        {plan && (
          <section className="day-plan" aria-live="polite">
            <p className="smart-origin">
              {t.planSummary(
                plan.stops.length,
                formatMiles(plan.totalMiles),
                plan.totalDriveMinutes,
                formatClock(plan.endMinutes),
              )}
            </p>
            <ol className="day-timeline">
              <li>
                <span className="day-time">{formatClock(plan.departMinutes)}</span>
                <div>
                  <strong>{t.planLeave(plan.start.label)}</strong>
                </div>
              </li>
              {plan.stops.map((stop, index) => (
                <li key={stop.farm.id}>
                  <span className="day-time">{formatClock(stop.arriveMinutes)}</span>
                  <div>
                    <strong>
                      {t.planStop(index + 1, stop.farm.name)}
                    </strong>
                    <small>
                      {roleLabels[stop.role]} · {stop.farm.municipality} · {t.planStay(stop.dwellMinutes)}
                    </small>
                    <small>
                      {t.planDrive(stop.driveMinutes, formatMiles(stop.driveMiles))}
                    </small>
                  </div>
                </li>
              ))}
            </ol>
            <div className="planner-actions">
              <button
                type="button"
                className="btn btn-route"
                onClick={() => onLoadRoute(plan.stops.map((stop) => stop.farm.id))}
              >
                {t.planLoad}
              </button>
              <a
                className="btn btn-maps"
                href={itineraryDirectionsUrl(plan.start, plan.stops.map((stop) => stop.farm))}
                target="_blank"
                rel="noreferrer"
              >
                {t.planMaps}
              </a>
            </div>
          </section>
        )}
      </div>
  )

  if (embedded) return body

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {body}
    </div>
  )
}
