import { useMemo, useState } from 'react'
import type { Farm } from '../types'
import { extractPhoneDigits } from '../lib/contact'
import { useI18n } from '../lib/i18n'

const WINDOWS = ['morning', 'afternoon', 'saturday', 'sunday'] as const
type ArrivalWindow = (typeof WINDOWS)[number]

interface ReserveSheetProps {
  farm: Farm
  onClose: () => void
}

const SKIP_CHOICE = /agroecolog|tour|pizzer|farm-to-table|tienda|degust|taller|caminata|recorrido/i

function productChoices(farm: Farm): string[] {
  const fromBuy = farm.whatToBuy
    .split(/,| y | and /i)
    .map((item) => item.replace(/[.:;]+$/g, '').trim())
    .filter((item) => item.length > 2 && item.length < 42)
  const specialties = farm.specialties.filter((item) => !SKIP_CHOICE.test(item))
  const merged = [...fromBuy, ...specialties]
  return [...new Set(merged)].slice(0, 8)
}

export function ReserveSheet({ farm, onClose }: ReserveSheetProps) {
  const { t, lang } = useI18n()
  const choices = useMemo(() => productChoices(farm), [farm])
  const [picked, setPicked] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [windowId, setWindowId] = useState<ArrivalWindow>('saturday')
  const [ath, setAth] = useState(true)
  const digits = extractPhoneDigits(farm.phone)

  function toggle(item: string) {
    setPicked((current) => {
      if (current.includes(item)) return current.filter((value) => value !== item)
      if (current.length >= 3) return current
      return [...current, item]
    })
  }

  function openWhatsApp() {
    if (!digits || picked.length === 0) return
    const products = picked.join(', ')
    const when = t.reserveWindowPhrase(windowId)
    const pay = ath
      ? lang === 'en'
        ? ' Payment by ATH Móvil.'
        : ' Pago por ATH Móvil.'
      : ''
    const extra = note.trim() ? ` ${note.trim()}` : ''
    const text =
      lang === 'en'
        ? `Hello, I saw you on Agricultorreo. Do you have ${products} available for pickup ${when}?${pay}${extra}`
        : `Saludos, los vi en Agricultorreo. ¿Tienen ${products} disponibles para pasar a recoger ${when}?${pay}${extra}`
    window.open(`https://wa.me/1${digits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal reserve-sheet" role="dialog" aria-labelledby="reserve-title" onClick={(event) => event.stopPropagation()}>
        <p className="eyebrow">{farm.name}</p>
        <h2 id="reserve-title">{t.reserveTitle}</h2>
        <p className="farm-place">{t.reserveLead}</p>
        <div className="practical-chip-row">
          {choices.map((item) => (
            <button
              key={item}
              type="button"
              className={`practical-chip${picked.includes(item) ? ' is-on' : ''}`}
              aria-pressed={picked.includes(item)}
              onClick={() => toggle(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label>
          {t.reserveNote}
          <input value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <p className="pill-label">{t.reserveWhen}</p>
        <div className="practical-chip-row">
          {WINDOWS.map((item) => (
            <button
              key={item}
              type="button"
              className={`practical-chip${windowId === item ? ' is-on' : ''}`}
              aria-pressed={windowId === item}
              onClick={() => setWindowId(item)}
            >
              {t.reserveWindow(item)}
            </button>
          ))}
        </div>
        <label className="start-toggle">
          <input type="checkbox" checked={ath} onChange={(event) => setAth(event.target.checked)} />
          <span>{t.reserveAth}</span>
        </label>
        <button type="button" className="btn btn-whatsapp btn-block" onClick={openWhatsApp} disabled={!digits || picked.length === 0}>
          {t.reserveOpen}
        </button>
      </div>
    </div>
  )
}
