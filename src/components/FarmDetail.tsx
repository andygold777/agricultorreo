import { useEffect, useMemo, useState } from 'react'
import type {
  CommunityCheckIn,
  CommunityPulse,
  Farm,
  FarmerUpdate,
  LiveSignal,
  PassportCheckIn,
  PulseTag,
  UserOrigin,
} from '../types'
import { fetchFarmCheckins } from '../lib/api'
import { aggregateTags, mergeFarmCheckIns } from '../lib/communityCheckins'
import { extractPhoneDigits, telHref } from '../lib/contact'
import { driveMinutesBetween, driveMinutesFromSanJuan, haversineKm } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { singleFarmDirectionsUrl, wazeDirectionsUrl } from '../lib/maps'
import type { FarmPhotoInfo } from '../lib/farmPhotos'
import { formatVisitDate } from '../lib/passport'
import { farmStory } from '../lib/farmStory'
import { farmSellsWeeklyStaples, farmStapleTags } from '../lib/staples'
import { trustForPlace } from '../lib/liveSignals'
import { farmSurplus } from '../lib/surplus'
import { FarmPhoto } from './FarmPhoto'
import { Heart } from './icons'
import { X } from 'lucide-react'
import { type CheckInDraft } from './CheckInComposer'
import { CheckInSheet } from './CheckInSheet'
import { FarmerUpdateCard } from './FarmerUpdateCard'
import { FarmTodayCard } from './FarmTodayCard'
import { PracticalBadges } from './PracticalBadges'
import { PulseCard } from './PulseCard'
import { RecentCheckins } from './RecentCheckins'
import { ReserveSheet } from './ReserveSheet'
import { TrustBadge } from './TrustBadge'

interface FarmDetailProps {
  farm: Farm
  allFarms: Farm[]
  inRoute: boolean
  favorite: boolean
  origin: UserOrigin | null
  checkIn: PassportCheckIn | null
  visitCount: number
  photo?: FarmPhotoInfo
  photos: Map<string, FarmPhotoInfo>
  farmerUpdate?: FarmerUpdate | null
  liveSignal?: LiveSignal
  pulses: CommunityPulse[]
  routeIds: string[]
  onClose: () => void
  onToggleRoute: () => void
  onToggleFavorite: () => void
  onReport: () => void
  onCheckIn: (draft: CheckInDraft) => Promise<void> | void
  onPulse: (tags: PulseTag[]) => Promise<void>
  onOpenFarmerPortal: () => void
  onOpenFarm: (id: string) => void
  onAddNearby: (id: string) => void
}

export function FarmDetail({
  farm,
  allFarms,
  inRoute,
  favorite,
  origin,
  checkIn,
  visitCount,
  photo,
  photos,
  farmerUpdate,
  liveSignal,
  pulses,
  routeIds,
  onClose,
  onToggleRoute,
  onToggleFavorite,
  onReport,
  onCheckIn,
  onPulse,
  onOpenFarmerPortal,
  onOpenFarm,
  onAddNearby,
}: FarmDetailProps) {
  const { t, lang, activityLabel } = useI18n()
  const callHref = telHref(farm.phone)
  const phoneDigits = extractPhoneDigits(farm.phone)
  const webHref = farm.website || farm.social
  const trust = trustForPlace(farm.id, liveSignal, pulses, farmerUpdate)
  const surplus = farmSurplus(farm, farmerUpdate, liveSignal, lang)
  const drive = origin ? driveMinutesBetween(origin, farm) : driveMinutesFromSanJuan(farm)
  const driveLabel = origin ? t.fromYou(drive) : t.fromSanJuan(drive)
  const [community, setCommunity] = useState<CommunityCheckIn[]>(() => mergeFarmCheckIns(farm.id, null))
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [reserveOpen, setReserveOpen] = useState(false)
  const tagCounts = aggregateTags(community)
  const nearby = useMemo(() => {
    return allFarms
      .filter((item) => item.id !== farm.id)
      .map((item) => ({
        farm: item,
        km: haversineKm(farm, item),
        minutes: driveMinutesBetween(farm, item),
      }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 3)
  }, [allFarms, farm])

  useEffect(() => {
    let cancelled = false
    setCommunity(mergeFarmCheckIns(farm.id, null))
    void fetchFarmCheckins(farm.id).then((feed) => {
      if (cancelled) return
      setCommunity(mergeFarmCheckIns(farm.id, feed?.checkins ?? null))
    })
    return () => {
      cancelled = true
    }
  }, [farm.id])

  async function handleCheckIn(draft: CheckInDraft) {
    await onCheckIn(draft)
    const feed = await fetchFarmCheckins(farm.id)
    setCommunity(mergeFarmCheckIns(farm.id, feed?.checkins ?? null))
  }

  return (
    <aside className="detail-panel" role="dialog" aria-labelledby="farm-detail-title">
      <div className="detail-hero">
        <FarmPhoto farm={farm} variant="detail" photo={photo} />
        <div className="detail-hero-actions">
          <button
            type="button"
            className={`heart-btn${favorite ? ' is-on' : ''}`}
            onClick={onToggleFavorite}
            aria-label={favorite ? t.removeFavorite : t.saveFavorite}
          >
            <Heart size={16} strokeWidth={1.5} fill={favorite ? 'currentColor' : 'none'} />
          </button>
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
        {visitCount > 0 && <span className="visit-chip visit-chip-detail">{t.communityVisits(visitCount)}</span>}
      </div>

      <div className="detail-head">
        <div>
          <h2 id="farm-detail-title">{farm.name}</h2>
          {farm.farmerName && <p className="farmer-name">{farm.farmerName}</p>}
          <p className="farm-place">
            {farm.municipality} · {driveLabel}
          </p>
          <div className="tag-row">
            {farm.overnightStay && (
              <span className="stay-badge">
                {t.overnightBadge}
                {farm.lodgingType ? ` · ${farm.lodgingType}` : ''}
              </span>
            )}
            <TrustBadge view={trust} />
            {surplus && <span className="surplus-badge">{t.surplusBadge}</span>}
          </div>
        </div>
      </div>

      <div className="detail-action-bar">
        <a className="btn btn-maps" href={singleFarmDirectionsUrl(farm)} target="_blank" rel="noreferrer">
          {t.directionsShort}
        </a>
        <a className="btn btn-soft" href={wazeDirectionsUrl(farm)} target="_blank" rel="noreferrer">
          {t.waze}
        </a>
        <button type="button" className={`btn ${inRoute ? 'btn-onroute' : 'btn-route'}`} onClick={onToggleRoute}>
          {inRoute ? t.inMyRoute : t.addToMyRoute}
        </button>
        {farm.overnightStay && farm.bookingUrl && (
          <a className="btn btn-stay" href={farm.bookingUrl} target="_blank" rel="noreferrer">
            {t.viewStayBook}
          </a>
        )}
        {phoneDigits ? (
          <button type="button" className="btn btn-whatsapp" onClick={() => setReserveOpen(true)}>
            {t.reserveCta}
          </button>
        ) : webHref ? (
          <a className="btn btn-soft" href={webHref} target="_blank" rel="noreferrer">
            {t.contactDirect}
          </a>
        ) : null}
        <button type="button" className="btn btn-maps checkin-launch" onClick={() => setCheckInOpen(true)}>
          {checkIn ? t.checkInAgain : t.checkInOpen}
        </button>
      </div>

      {surplus && (
        <p className="surplus-note">
          {t.surplusNote(surplus.note)}
          {surplus.priceNote ? ` ${surplus.priceNote}` : ''}
        </p>
      )}

      <PulseCard placeId={farm.id} pulses={pulses} onConfirm={onPulse} />

      {farm.overnightStay && (
        <section className="detail-block stay-detail">
          <h3>{t.overnightBadge}</h3>
          {farm.lodgingType && <p className="stay-type">{farm.lodgingType}</p>}
          <p>{lang === 'en' ? farm.lodgingDescriptionEn || farm.lodgingDescription : farm.lodgingDescription}</p>
          {farm.bookingUrl && (
            <a className="btn btn-stay" href={farm.bookingUrl} target="_blank" rel="noreferrer">
              {t.viewStayBook}
            </a>
          )}
        </section>
      )}

      <section className="farm-story" aria-labelledby="farm-story-title">
        <h3 id="farm-story-title">{t.farmStoryTitle}</h3>
        <p>{farmStory(farm, lang)}</p>
      </section>

      <FarmTodayCard farm={farm} liveStatus={farmerUpdate?.liveStatus} />

      {farmerUpdate && <FarmerUpdateCard update={farmerUpdate} />}

      <section className="detail-block do">
        <h3>{t.whatYouCanDoBuy}</h3>
        {farmSellsWeeklyStaples(farm) && (
          <div className="tag-row">
            <span className="staple-chip">{t.directFarmer}</span>
            {farmStapleTags(farm, lang).map((tag) => (
              <span key={tag} className="staple-tag">
                {tag}
              </span>
            ))}
          </div>
        )}
        {farm.activities.length > 0 && (
          <div className="tag-row">
            {farm.activities.map((activity) => (
              <span key={activity} className="experience-pill">
                {activityLabel(activity)}
              </span>
            ))}
          </div>
        )}
        <p>{farm.whatToDo}</p>
        <p>{farm.whatToBuy}</p>
        {farm.specialties.length > 0 && <p className="note">{farm.specialties.join(' · ')}</p>}
      </section>

      <div className="contact-actions">
        {callHref && (
          <a className="btn btn-soft" href={callHref}>
            {t.call}
          </a>
        )}
        {webHref && (
          <a className="btn btn-soft" href={webHref} target="_blank" rel="noreferrer">
            {t.web}
          </a>
        )}
      </div>

      <section className="detail-community">
        <PracticalBadges counts={tagCounts} />
        <RecentCheckins checkIns={community} />
      </section>

      <section className="nearby-farms" aria-labelledby="nearby-farms-title">
        <h3 id="nearby-farms-title">{t.nearbyFarms}</h3>
        <div className="nearby-farm-list">
          {nearby.map((item) => (
            <article key={item.farm.id} className="nearby-farm-card">
              <button type="button" className="nearby-farm-main" onClick={() => onOpenFarm(item.farm.id)}>
                {photos.get(item.farm.id) && <img src={photos.get(item.farm.id)?.src} alt="" />}
                <span>
                  <strong>{t.nearbyDrive(item.minutes, item.farm.name)}</strong>
                  <small>{item.farm.municipality}</small>
                </span>
              </button>
              <button
                type="button"
                className={`btn btn-soft${routeIds.includes(item.farm.id) ? ' is-on' : ''}`}
                onClick={() => onAddNearby(item.farm.id)}
              >
                {routeIds.includes(item.farm.id) ? t.inMyRoute : t.addToRouteShort}
              </button>
            </article>
          ))}
        </div>
      </section>

      {lang === 'en' && t.farmNotesEs && <p className="note">{t.farmNotesEs}</p>}
      {farm.reservationNote && <p className="note">{farm.reservationNote}</p>}

      <button type="button" className="text-link farmer-ask" onClick={onOpenFarmerPortal}>
        {t.farmerFooter}
      </button>
      <button type="button" className="text-link" onClick={onReport}>
        {t.report}
      </button>

      {reserveOpen && <ReserveSheet farm={farm} onClose={() => setReserveOpen(false)} />}

      {checkInOpen && (
        <CheckInSheet
          farm={farm}
          fallbackPhoto={photo?.src}
          alreadyVisited={Boolean(checkIn)}
          savedLabel={checkIn ? t.checkInSaved(formatVisitDate(checkIn.visitedAt, lang)) : undefined}
          onClose={() => setCheckInOpen(false)}
          onSubmit={handleCheckIn}
        />
      )}
    </aside>
  )
}
