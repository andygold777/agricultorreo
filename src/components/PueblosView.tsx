import { useEffect, useMemo, useState } from 'react'
import type { Farm, PassportCheckIn } from '../types'
import { useI18n } from '../lib/i18n'
import {
  createPassportStoryCard,
  downloadPassportStoryCard,
  formatVisitDate,
  PASSPORT_REGIONS,
  passportBadges,
  passportTowns,
  type BadgeId,
} from '../lib/passport'
import { PR_PUEBLO_COUNT } from '../lib/pueblos'
import { PuertoRicoMap } from './PuertoRicoMap'
import { BADGE_ICONS, Icon } from './icons'
import { FieldAlbum } from './FieldAlbum'

interface PueblosViewProps {
  farms: Farm[]
  checkIns: PassportCheckIn[]
  onOpenFarm: (id: string) => void
  onSelectTown: (name: string) => void
  onAddFarmTown: (name: string) => void
}

export function PueblosView({
  farms,
  checkIns,
  onOpenFarm,
  onSelectTown,
  onAddFarmTown,
}: PueblosViewProps) {
  const { t, lang } = useI18n()
  const [sharing, setSharing] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const farmTowns = useMemo(() => passportTowns(farms), [farms])
  const badges = useMemo(() => passportBadges(checkIns, farms), [checkIns, farms])
  const visitedTowns = new Set(checkIns.map((item) => item.municipality))
  const visitedRegions = new Set(checkIns.map((item) => item.region))
  const badgeLabels: Record<BadgeId, string> = {
    primer: t.badgePrimer,
    catador: t.badgeCatador,
    explorador: t.badgeExplorador,
    amigo: t.badgeAmigo,
    leyenda: t.badgeLeyenda,
  }
  const regionLabels = {
    Metro: t.regionMetro,
    Norte: t.regionNorte,
    Este: t.regionEste,
    Centro: t.regionCentro,
    Sur: t.regionSur,
    Oeste: t.regionOeste,
  }
  const pins = checkIns
    .map((stamp) => farms.find((farm) => farm.id === stamp.farmId))
    .filter((farm): farm is Farm => Boolean(farm))
    .map((farm) => ({ lat: farm.lat, lng: farm.lng, label: farm.name }))

  useEffect(() => {
    let cancelled = false
    let objectUrl = ''
    async function renderPreview() {
      try {
        const blob = await createPassportStoryCard({
          lang,
          checkIns,
          badges,
          badgeLabels,
          townsVisited: visitedTowns.size,
          townTotal: PR_PUEBLO_COUNT,
          regionsVisited: visitedRegions.size,
          pins,
          farmTowns: farmTowns.map((town) => town.name),
          visitedTowns: [...visitedTowns],
        })
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setPreviewUrl(objectUrl)
      } catch {
        if (!cancelled) setPreviewUrl('')
      }
    }
    void renderPreview()
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
    // Preview depends on language and collected stamps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, checkIns, farms])

  async function sharePassport() {
    setSharing(true)
    setShareMessage('')
    try {
      const blob = await createPassportStoryCard({
        lang,
        checkIns,
        badges,
        badgeLabels,
        townsVisited: visitedTowns.size,
        townTotal: PR_PUEBLO_COUNT,
        regionsVisited: visitedRegions.size,
        pins,
        farmTowns: farmTowns.map((town) => town.name),
        visitedTowns: [...visitedTowns],
      })
      await downloadPassportStoryCard(blob, 'pasaporte-agricultorreo.png')
      setShareMessage(t.passportShared)
    } catch {
      setShareMessage(t.passportShareFail)
    } finally {
      setSharing(false)
    }
  }

  return (
    <section className="mode-page pueblos-page" aria-labelledby="pueblos-title">
      <div className="mode-page-head">
        <p className="eyebrow">{t.passportEyebrow}</p>
        <h1 id="pueblos-title">{t.pueblosTitle}</h1>
        <p className="farm-place">{t.pueblosLead}</p>
      </div>

      <div className="passport-stats">
        <article>
          <strong>{checkIns.length}</strong>
          <span>{t.passportFarms}</span>
        </article>
        <article>
          <strong>{visitedRegions.size}/6</strong>
          <span>{t.passportRegions}</span>
        </article>
        <article>
          <strong>
            {visitedTowns.size}/{PR_PUEBLO_COUNT}
          </strong>
          <span>{t.passportTowns}</span>
        </article>
      </div>

      <div className="pueblos-hero">
        <PuertoRicoMap
          farms={farms}
          visitedTowns={[...visitedTowns]}
          onSelectTown={onSelectTown}
          onAddFarmTown={onAddFarmTown}
        />
        <section className="story-preview">
          <h2>{t.storyPreview}</h2>
          {previewUrl ? (
            <img src={previewUrl} alt={t.storyPreview} className="story-preview-image" />
          ) : (
            <p className="empty-list">{t.passportSharing}</p>
          )}
          <button type="button" className="btn btn-maps btn-block" onClick={() => void sharePassport()} disabled={sharing}>
            {sharing ? t.passportSharing : t.passportShare}
          </button>
          {shareMessage && <p className="share-msg">{shareMessage}</p>}
        </section>
      </div>

      <section className="passport-progress">
        <h2>{t.passportRegionProgress}</h2>
        {PASSPORT_REGIONS.map((region) => {
          const regionTowns = farmTowns.filter((town) => town.region === region)
          const stamped = regionTowns.filter((town) => visitedTowns.has(town.name)).length
          const pct = regionTowns.length === 0 ? 0 : Math.round((stamped / regionTowns.length) * 100)
          return (
            <div key={region} className="passport-region">
              <div className="passport-region-head">
                <strong>{regionLabels[region]}</strong>
                <span>
                  {stamped}/{regionTowns.length}
                </span>
              </div>
              <div className="passport-bar" aria-hidden="true">
                <i style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </section>

      <section>
        <h2>{t.passportBadges}</h2>
        <div className="badge-grid">
          {badges.map((badge) => (
            <article key={badge.id} className={`badge-card${badge.unlocked ? ' is-on' : ''}`}>
              <Icon icon={BADGE_ICONS[badge.id]} size={18} />
              <strong>{badgeLabels[badge.id]}</strong>
              <small>{badge.unlocked ? t.badgeUnlocked : t.badgeLocked}</small>
            </article>
          ))}
        </div>
      </section>

      <FieldAlbum onOpenFarm={onOpenFarm} />

      <section>
        <h2>{t.passportStamps}</h2>
        {checkIns.length === 0 ? (
          <p className="empty-list">{t.passportEmpty}</p>
        ) : (
          <ul className="stamp-list">
            {checkIns.map((stamp) => (
              <li key={stamp.farmId}>
                <button type="button" onClick={() => onOpenFarm(stamp.farmId)}>
                  <strong>{stamp.farmName}</strong>
                  <small>
                    {stamp.municipality} · {regionLabels[stamp.region]} · {formatVisitDate(stamp.visitedAt, lang)}
                  </small>
                  {stamp.note && <em>{stamp.note}</em>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>{t.passportTownBook}</h2>
        <div className="town-stamps">
          {farmTowns.map((town) => (
            <span key={town.name} className={`town-stamp${visitedTowns.has(town.name) ? ' is-on' : ''}`}>
              {town.name}
            </span>
          ))}
        </div>
      </section>

    </section>
  )
}
