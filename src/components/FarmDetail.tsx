import { useEffect, useState } from 'react'
import type { CommunityCheckIn, Farm, FarmerUpdate, PassportCheckIn, UserOrigin } from '../types'
import { fetchFarmCheckins } from '../lib/api'
import { aggregateTags, mergeFarmCheckIns } from '../lib/communityCheckins'
import { telHref, whatsappHref } from '../lib/contact'
import { driveMinutesFromSanJuan, formatMiles, haversineMiles } from '../lib/geo'
import { useI18n } from '../lib/i18n'
import { singleFarmDirectionsUrl } from '../lib/maps'
import type { FarmPhotoInfo } from '../lib/farmPhotos'
import { formatVisitDate } from '../lib/passport'
import { FarmPhoto } from './FarmPhoto'
import { Heart } from './icons'
import { X } from 'lucide-react'
import { type CheckInDraft } from './CheckInComposer'
import { CheckInSheet } from './CheckInSheet'
import { FarmerUpdateCard } from './FarmerUpdateCard'
import { HourlyForecast } from './HourlyForecast'
import { OpenStatusPill } from './OpenStatusPill'
import { PracticalBadges } from './PracticalBadges'
import { RecentCheckins } from './RecentCheckins'
import { WeatherPill } from './WeatherPill'

interface FarmDetailProps {
  farm: Farm
  inRoute: boolean
  favorite: boolean
  origin: UserOrigin | null
  checkIn: PassportCheckIn | null
  visitCount: number
  photo?: FarmPhotoInfo
  farmerUpdate?: FarmerUpdate | null
  onClose: () => void
  onToggleRoute: () => void
  onToggleFavorite: () => void
  onReport: () => void
  onCheckIn: (draft: CheckInDraft) => Promise<void> | void
  onOpenFarmerPortal: () => void
}

export function FarmDetail({
  farm,
  inRoute,
  favorite,
  origin,
  checkIn,
  visitCount,
  photo,
  farmerUpdate,
  onClose,
  onToggleRoute,
  onToggleFavorite,
  onReport,
  onCheckIn,
  onOpenFarmerPortal,
}: FarmDetailProps) {
  const { t, lang, activityLabel, categoryLabel, sizeLabel } = useI18n()
  const callHref = telHref(farm.phone)
  const waHref = whatsappHref(farm.phone)
  const webHref = farm.website || farm.social
  const distance = origin ? formatMiles(haversineMiles(origin, farm)) : null
  const drive = driveMinutesFromSanJuan(farm)
  const [community, setCommunity] = useState<CommunityCheckIn[]>(() => mergeFarmCheckIns(farm.id, null))
  const [checkInOpen, setCheckInOpen] = useState(false)
  const tagCounts = aggregateTags(community)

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
          <p className="eyebrow">
            {categoryLabel(farm.category)}
            {distance ? ` · ${distance}` : ''}
          </p>
          <h2 id="farm-detail-title">{farm.name}</h2>
          {farm.farmerName && <p className="farmer-name">{farm.farmerName}</p>}
          <p className="farm-place">
            {farm.municipality} · {farm.region} · {t.fromSanJuan(drive)}
          </p>
        </div>
      </div>

      <button type="button" className="btn btn-maps btn-block checkin-launch" onClick={() => setCheckInOpen(true)}>
        {checkIn ? t.checkInAgain : t.checkInOpen}
      </button>

      <div className="detail-live-strip">
        <OpenStatusPill farm={farm} liveStatus={farmerUpdate?.liveStatus} />
        <WeatherPill farm={farm} />
      </div>

      <HourlyForecast farm={farm} />

      {farmerUpdate && <FarmerUpdateCard update={farmerUpdate} />}

      <PracticalBadges counts={tagCounts} />

      <div className="detail-badges">
        <span className="size-chip">{sizeLabel(farm.farmSize)}</span>
        {farm.source && <span className="size-chip">{farm.source}</span>}
        {farm.custom && <span className="size-chip">{t.community}</span>}
        {checkIn && <span className="stamp-chip stamp-chip-inline">{t.visitedStamp}</span>}
      </div>

      <RecentCheckins checkIns={community} />

      <button type="button" className="text-link farmer-ask" onClick={onOpenFarmerPortal}>
        {t.farmerAsk}
      </button>

      <section className="detail-block do">
        <h3>{t.whatToDoTitle}</h3>
        <div className="tag-row">
          {farm.activities.map((activity) => (
            <span key={activity} className="experience-pill">
              {activityLabel(activity)}
            </span>
          ))}
        </div>
        <p>{farm.whatToDo}</p>
      </section>

      <div className="contact-actions">
        {callHref && (
          <a className="btn btn-soft" href={callHref}>
            {t.call}
          </a>
        )}
        {waHref && (
          <a className="btn btn-whatsapp" href={waHref} target="_blank" rel="noreferrer">
            {t.whatsapp}
          </a>
        )}
        {farm.email && (
          <a className="btn btn-soft" href={`mailto:${farm.email}`}>
            {t.email}
          </a>
        )}
        {webHref && (
          <a className="btn btn-soft" href={webHref} target="_blank" rel="noreferrer">
            {t.web}
          </a>
        )}
        <a
          className="btn btn-maps"
          href={singleFarmDirectionsUrl(farm)}
          target="_blank"
          rel="noreferrer"
        >
          {t.directions}
        </a>
        <button
          type="button"
          className={`btn ${inRoute ? 'btn-onroute' : 'btn-route'}`}
          onClick={onToggleRoute}
        >
          {inRoute ? t.inRoute : t.addToRoute}
        </button>
      </div>

      {lang === 'en' && t.farmNotesEs && <p className="note">{t.farmNotesEs}</p>}
      <p className="detail-copy">{farm.description}</p>

      <section className="detail-block buy">
        <h3>{t.whatToBuyTitle}</h3>
        <p>{farm.whatToBuy}</p>
      </section>

      {farm.reservationNote && <p className="note">{farm.reservationNote}</p>}
      <p className="note">{t.confirmHours}</p>
      <p className="note">{t.driveEstimate}</p>

      <div className="detail-actions">
        <button type="button" className="text-link" onClick={onReport}>
          {t.report}
        </button>
      </div>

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
