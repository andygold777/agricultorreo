import type { Farm, UserOrigin } from '../types'
import { whatsappHref } from '../lib/contact'
import { driveMinutesFromSanJuan, formatMiles, haversineMiles } from '../lib/geo'
import type { FarmPhotoInfo } from '../lib/farmPhotos'
import { farmPinKind } from '../lib/farmPins'
import { useI18n } from '../lib/i18n'
import type { TrustView } from '../lib/liveSignals'
import { produceWhatsAppMessage, type ProduceId, type ProduceMatch } from '../lib/produceSearch'
import { farmSellsWeeklyStaples, farmStapleTags } from '../lib/staples'
import { FarmPhoto } from './FarmPhoto'
import { Heart, Icon, PIN_ICONS } from './icons'
import { TrustBadge } from './TrustBadge'

interface FarmCardProps {
  farm: Farm
  selected: boolean
  inRoute: boolean
  favorite: boolean
  visited: boolean
  visitCount: number
  origin: UserOrigin | null
  photo?: FarmPhotoInfo
  trust?: TrustView
  surplusNote?: string
  placeNote?: string
  produceMatch?: ProduceMatch
  produceQuery?: ProduceId[]
  onOpen: () => void
  onToggleRoute: () => void
  onToggleFavorite: () => void
}

export function FarmCard({
  farm,
  selected,
  inRoute,
  favorite,
  visited,
  visitCount,
  origin,
  photo,
  trust,
  surplusNote,
  placeNote,
  produceMatch,
  produceQuery = [],
  onOpen,
  onToggleRoute,
  onToggleFavorite,
}: FarmCardProps) {
  const { t, lang, activityLabel } = useI18n()
  const matchLabel =
    produceMatch && produceMatch.matchCount > 0
      ? produceMatch.requestedCount > 1
        ? t.matchHaveAll(produceMatch.matchCount, produceMatch.requestedCount, produceMatch.matchedProducts.join(' · '))
        : t.matchHave(produceMatch.matchedProducts.join(' · '))
      : ''
  const waHref = matchLabel ? whatsappHref(farm.phone, produceWhatsAppMessage(produceQuery, lang)) : null
  const stapleTags = farmStapleTags(farm, lang)
  const distance = origin ? formatMiles(haversineMiles(origin, farm)) : null
  const drive = driveMinutesFromSanJuan(farm)
  const kind = farmPinKind(farm)
  const pinLabel = {
    cafe: t.pinCafe,
    animals: t.pinAnimals,
    harvest: t.pinHarvest,
    flowers: t.pinFlowers,
    table: t.pinTable,
  }[kind]

  return (
    <article className={`farm-card${selected ? ' is-selected' : ''}`}>
      <div className="farm-card-media">
        <button type="button" className="farm-card-photo-btn" onClick={onOpen} aria-label={farm.name}>
          <FarmPhoto farm={farm} variant="card" photo={photo} />
          <span className="farm-card-shade" />
          <span className={`cat-chip cat-chip-overlay pin-chip pin-${kind}`}>
            <Icon icon={PIN_ICONS[kind]} size={13} /> {pinLabel}
          </span>
        </button>
        <button
          type="button"
          className={`heart-btn heart-btn-overlay${favorite ? ' is-on' : ''}`}
          onClick={onToggleFavorite}
          aria-label={favorite ? t.removeFavorite : t.saveFavorite}
        >
          <Heart size={16} strokeWidth={1.5} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        {visited && <span className="stamp-chip">{t.visitedStamp}</span>}
        {visitCount > 0 && <span className="visit-chip">{t.communityVisits(visitCount)}</span>}
      </div>
      <button type="button" className="farm-card-main" onClick={onOpen}>
        <h3>{farm.name}</h3>
        <p className="farm-place">
          {farm.municipality}
          {placeNote ? ` · ${placeNote}` : distance ? ` · ${distance}` : ` · ${t.fromSanJuan(drive)}`}
        </p>
        <p className="farm-card-blurb">{farm.description}</p>
        <div className="tag-row">
          {farm.overnightStay && (
            <span className="stay-badge">
              {t.overnightBadge}
              {farm.lodgingType ? ` · ${farm.lodgingType}` : ''}
            </span>
          )}
          {trust && <TrustBadge view={trust} />}
          {surplusNote && <span className="surplus-badge">{t.surplusBadge}</span>}
          {farmSellsWeeklyStaples(farm) && (
            <span className="staple-chip">{t.directFarmer}</span>
          )}
          {stapleTags.map((tag) => (
            <span key={tag} className="staple-tag">
              {tag}
            </span>
          ))}
          {farm.activities.slice(0, 2).map((activity) => (
            <span key={activity} className="experience-pill">
              {activityLabel(activity)}
            </span>
          ))}
        </div>
      </button>
      {matchLabel && (
        <div className="produce-match-block">
          <p className="produce-match-badge">{matchLabel}</p>
          <p className="how-to-buy">{t.howToBuyFarm}</p>
          {waHref ? (
            <a className="btn btn-whatsapp" href={waHref} target="_blank" rel="noreferrer">
              {t.whatsappBuy}
            </a>
          ) : (
            <button type="button" className="btn btn-soft" onClick={onOpen}>
              {t.viewFarmAndRoute}
            </button>
          )}
        </div>
      )}
      {farm.overnightStay && (
        <div className="stay-card-block">
          <p>{lang === 'en' ? farm.lodgingDescriptionEn || farm.lodgingDescription : farm.lodgingDescription}</p>
          {farm.bookingUrl && (
            <a className="btn btn-stay" href={farm.bookingUrl} target="_blank" rel="noreferrer">
              {t.viewStayBook}
            </a>
          )}
        </div>
      )}
      <button
        type="button"
        className={`route-toggle${inRoute ? ' is-on' : ''}`}
        onClick={onToggleRoute}
      >
        {inRoute ? t.inRoute : t.addToRouteShort}
      </button>
    </article>
  )
}
