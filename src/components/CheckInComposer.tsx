import { useState } from 'react'
import { Download, MapPinned, Share2 } from 'lucide-react'
import type { Farm, PracticalTagId } from '../types'
import { haversineKm } from '../lib/geo'
import { blobToJpegDataUrl, saveFieldAlbumItem } from '../lib/fieldAlbum'
import {
  createEditorialPostcard,
  downloadEditorialPostcard,
  shareEditorialPostcard,
  type PostcardTheme,
} from '../lib/editorialPostcard'
import { PRACTICAL_TAG_ICONS, PRACTICAL_TAGS } from '../lib/practicalTags'
import { useI18n } from '../lib/i18n'
import { fetchFarmWeather } from '../utils/weather'
import { CameraDropzone } from './CameraDropzone'
import { Icon } from './icons'
import { practicalTagLabel } from './PracticalBadges'

export interface CheckInDraft {
  visitorName: string
  photoDataUrl: string
  boughtToday: string
  roadTip: string
  tags: PracticalTagId[]
  verified: boolean
  lat?: number
  lng?: number
  temperatureF?: number
}

interface CheckInComposerProps {
  farm: Farm
  fallbackPhoto?: string
  alreadyVisited: boolean
  savedLabel?: string
  onSubmit: (draft: CheckInDraft) => Promise<void> | void
}

export function CheckInComposer({
  farm,
  fallbackPhoto,
  alreadyVisited,
  savedLabel,
  onSubmit,
}: CheckInComposerProps) {
  const { lang, t } = useI18n()
  const [visitorName, setVisitorName] = useState('')
  const [boughtToday, setBoughtToday] = useState('')
  const [roadTip, setRoadTip] = useState('')
  const [photoDataUrl, setPhotoDataUrl] = useState('')
  const [tags, setTags] = useState<PracticalTagId[]>([])
  const [busy, setBusy] = useState(false)
  const [gpsBusy, setGpsBusy] = useState(false)
  const [gpsMessage, setGpsMessage] = useState('')
  const [verified, setVerified] = useState(false)
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [postcardUrl, setPostcardUrl] = useState('')
  const [postcardBlob, setPostcardBlob] = useState<Blob | null>(null)
  const [postcardTheme, setPostcardTheme] = useState<PostcardTheme>('cream')
  const [postcardInput, setPostcardInput] = useState<Parameters<typeof createEditorialPostcard>[0] | null>(null)

  function toggleTag(tag: PracticalTagId) {
    setTags((current) => (current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]))
  }

  function verifyGps() {
    if (!navigator.geolocation) {
      setGpsMessage(t.gpsDenied)
      return
    }
    setGpsBusy(true)
    setGpsMessage(t.gpsChecking)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = { lat: position.coords.latitude, lng: position.coords.longitude }
        const distance = haversineKm(next, farm)
        setCoords(next)
        const coordsLabel = `${Math.abs(next.lat).toFixed(4)}°${next.lat >= 0 ? 'N' : 'S'}, ${Math.abs(next.lng).toFixed(4)}°${next.lng >= 0 ? 'E' : 'W'}`
        if (distance <= 1.5) {
          setVerified(true)
          setGpsMessage(t.gpsVerifiedDetail(distance.toFixed(1), coordsLabel))
        } else {
          setVerified(false)
          setGpsMessage(t.gpsFar)
        }
        setGpsBusy(false)
      },
      () => {
        setVerified(false)
        setGpsMessage(t.gpsDenied)
        setGpsBusy(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  async function refreshPostcard(theme: PostcardTheme) {
    if (!postcardInput) return
    setPostcardTheme(theme)
    const blob = await createEditorialPostcard({ ...postcardInput, theme })
    setPostcardBlob(blob)
    setPostcardUrl((current) => {
      if (current) URL.revokeObjectURL(current)
      return URL.createObjectURL(blob)
    })
  }

  async function handleSubmit() {
    setBusy(true)
    try {
      const weather = await fetchFarmWeather(farm.lat, farm.lng)
      const draft: CheckInDraft = {
        visitorName,
        photoDataUrl,
        boughtToday,
        roadTip,
        tags,
        verified,
        lat: coords?.lat,
        lng: coords?.lng,
        temperatureF: weather?.temperatureF,
      }
      await onSubmit(draft)
      const nextInput = {
        farm,
        lang,
        photoSrc: photoDataUrl || fallbackPhoto,
        boughtToday,
        tags,
        tagLabels: {
          ath_movil: t.tagAth,
          low_car: t.tagLowCar,
          needs_4x4: t.tag4x4,
          kid_friendly: t.tagKids,
          arrive_early: t.tagEarly,
          shaded_breezy: t.tagShade,
        },
        visitedAt: new Date().toISOString(),
        temperatureF: weather?.temperatureF,
        verified,
        lat: coords?.lat ?? farm.lat,
        lng: coords?.lng ?? farm.lng,
        theme: postcardTheme,
      }
      setPostcardInput(nextInput)
      const blob = await createEditorialPostcard(nextInput)
      setPostcardBlob(blob)
      setPostcardUrl(URL.createObjectURL(blob))
      const imageDataUrl = await blobToJpegDataUrl(blob)
      saveFieldAlbumItem({
        id: `album-${farm.id}-${Date.now()}`,
        farmId: farm.id,
        farmName: farm.name,
        municipality: farm.municipality,
        imageDataUrl,
        verified,
        createdAt: new Date().toISOString(),
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="checkin-box">
      <p className="checkin-kicker">{alreadyVisited ? t.checkInAgain : t.checkInOpen}</p>
      <CameraDropzone photoDataUrl={photoDataUrl} onChange={setPhotoDataUrl} />

      <button
        type="button"
        className={`gps-verify${verified ? ' is-on' : ''}`}
        onClick={verifyGps}
        disabled={gpsBusy}
      >
        <Icon icon={MapPinned} size={15} />
        {verified ? t.gpsVerified : t.gpsVerify}
      </button>
      {gpsMessage && <p className="note">{gpsMessage}</p>}

      <p className="pill-label">{t.checkInChips}</p>
      <div className="practical-chip-row">
        {PRACTICAL_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`practical-chip${tags.includes(tag) ? ' is-on' : ''}`}
            aria-pressed={tags.includes(tag)}
            onClick={() => toggleTag(tag)}
          >
            <Icon icon={PRACTICAL_TAG_ICONS[tag]} size={13} />
            {practicalTagLabel(tag, t)}
          </button>
        ))}
      </div>

      <label>
        {t.checkInBought}
        <input
          value={boughtToday}
          onChange={(event) => setBoughtToday(event.target.value)}
          placeholder={t.checkInBoughtPlaceholder}
        />
      </label>
      <label>
        {t.checkInRoadTip}
        <input
          value={roadTip}
          onChange={(event) => setRoadTip(event.target.value)}
          placeholder={t.checkInRoadPlaceholder}
        />
      </label>
      <label>
        {t.checkInVisitor}
        <input
          value={visitorName}
          onChange={(event) => setVisitorName(event.target.value)}
          placeholder={t.checkInVisitorPlaceholder}
        />
      </label>
      <button type="button" className="btn btn-maps btn-block" onClick={() => void handleSubmit()} disabled={busy}>
        {alreadyVisited ? t.checkInAgain : t.checkInOpen}
      </button>
      {savedLabel && <p className="note">{savedLabel}</p>}

      {postcardUrl && postcardBlob && (
        <div className="postcard-confirm">
          <p>{t.postcardReady}</p>
          <div className="postcard-theme-toggle" role="group" aria-label={t.postcardReady}>
            <button
              type="button"
              className={postcardTheme === 'cream' ? 'is-on' : ''}
              onClick={() => void refreshPostcard('cream')}
            >
              {t.postcardCream}
            </button>
            <button
              type="button"
              className={postcardTheme === 'night' ? 'is-on' : ''}
              onClick={() => void refreshPostcard('night')}
            >
              {t.postcardNight}
            </button>
          </div>
          <img src={postcardUrl} alt={t.postcardReady} />
          <div className="postcard-actions">
            <button
              type="button"
              className="btn btn-soft"
              onClick={() => downloadEditorialPostcard(postcardBlob, farm.name)}
            >
              <Icon icon={Download} size={15} />
              {t.downloadPostcard}
            </button>
            <button
              type="button"
              className="btn btn-maps"
              onClick={() => void shareEditorialPostcard(postcardBlob, farm.name)}
            >
              <Icon icon={Share2} size={15} />
              {t.sharePostcard}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
