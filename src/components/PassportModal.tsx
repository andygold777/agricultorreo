import { useMemo, useState } from 'react'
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
import { BADGE_ICONS, Icon } from './icons'
import { FieldAlbum } from './FieldAlbum'

interface PassportModalProps {
  farms: Farm[]
  checkIns: PassportCheckIn[]
  onClose: () => void
  onOpenFarm: (id: string) => void
}

export function PassportModal({ farms, checkIns, onClose, onOpenFarm }: PassportModalProps) {
  const { t, lang } = useI18n()
  const [sharing, setSharing] = useState(false)
  const [shareMessage, setShareMessage] = useState('')
  const towns = useMemo(() => passportTowns(farms), [farms])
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
        townTotal: towns.length,
        regionsVisited: visitedRegions.size,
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
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal passport-modal"
        role="dialog"
        aria-labelledby="passport-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="detail-head">
          <div>
            <p className="eyebrow">{t.passportEyebrow}</p>
            <h2 id="passport-title">{t.passportTitle}</h2>
            <p className="farm-place">{t.passportLead}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            ×
          </button>
        </div>

        <div className="passport-stats">
          <article>
            <strong>{checkIns.length}</strong>
            <span>{t.passportFarms}</span>
          </article>
          <article>
            <strong>
              {visitedRegions.size}/6
            </strong>
            <span>{t.passportRegions}</span>
          </article>
          <article>
            <strong>
              {visitedTowns.size}/{towns.length}
            </strong>
            <span>{t.passportTowns}</span>
          </article>
        </div>

        <section className="passport-progress">
          <h3>{t.passportRegionProgress}</h3>
          {PASSPORT_REGIONS.map((region) => {
            const regionTowns = towns.filter((town) => town.region === region)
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
          <h3>{t.passportBadges}</h3>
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
          <h3>{t.passportStamps}</h3>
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
          <h3>{t.passportTownBook}</h3>
          <div className="town-stamps">
            {towns.map((town) => (
              <span
                key={town.name}
                className={`town-stamp${visitedTowns.has(town.name) ? ' is-on' : ''}`}
              >
                {town.name}
              </span>
            ))}
          </div>
        </section>

        <button type="button" className="btn btn-maps btn-block" onClick={() => void sharePassport()} disabled={sharing}>
          {sharing ? t.passportSharing : t.passportShare}
        </button>
        {shareMessage && <p className="share-msg">{shareMessage}</p>}
      </div>
    </div>
  )
}
