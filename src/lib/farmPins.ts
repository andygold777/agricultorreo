import type { Farm } from '../types'
import { farmPhotoTheme } from './farmPhotos'

export type FarmPinKind = 'cafe' | 'animals' | 'harvest' | 'flowers' | 'table'

export const FARM_PIN_COLORS: Record<FarmPinKind, string> = {
  cafe: '#C88A2E',
  animals: '#D95D39',
  harvest: '#2F6F4E',
  flowers: '#C94A6A',
  table: '#D97706',
}

const PIN_ICONS: Record<FarmPinKind, string> = {
  cafe: '<ellipse cx="8" cy="8.4" rx="4.1" ry="5.2" fill="#fff"/><path d="M8 3.6c1.5 1.7 1.5 8 0 9.6" fill="none" stroke="#C88A2E" stroke-width="1.35" stroke-linecap="round"/>',
  animals:
    '<path d="M3.1 12.8V8.2L8 4.4l4.9 3.8v4.6H3.1Z" fill="#fff"/><path d="M6.5 12.8V9.7h3v3.1" fill="#D95D39"/>',
  harvest:
    '<path d="M3.3 7.4h9.4l-.85 6H4.15L3.3 7.4Z" fill="#fff"/><path d="M5.3 7.4c.35-2.1 1.45-3.3 2.7-3.3s2.35 1.2 2.7 3.3" fill="none" stroke="#fff" stroke-width="1.45" stroke-linecap="round"/>',
  flowers:
    '<circle cx="8" cy="8.1" r="1.55" fill="#fff"/><circle cx="8" cy="4.5" r="1.85" fill="#fff"/><circle cx="11.4" cy="6.7" r="1.85" fill="#fff"/><circle cx="10.3" cy="10.8" r="1.85" fill="#fff"/><circle cx="5.7" cy="10.8" r="1.85" fill="#fff"/><circle cx="4.6" cy="6.7" r="1.85" fill="#fff"/>',
  table:
    '<path d="M5.1 3.3v4.3c0 1 .55 1.55 1.35 1.55V13.1" fill="none" stroke="#fff" stroke-width="1.45" stroke-linecap="round"/><path d="M4.15 3.3v2.7M6.05 3.3v2.7" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/><path d="M10.7 3.3c1.55 0 2.15 1.35 2.15 3.05 0 1.4-.75 2.15-2.15 2.35V13.1" fill="none" stroke="#fff" stroke-width="1.45" stroke-linecap="round"/>',
}

export function farmPinKind(farm: Farm): FarmPinKind {
  const theme = farmPhotoTheme(farm)
  if (theme === 'cafe' || theme === 'cacao') return 'cafe'
  if (theme === 'animals' || theme === 'dairy') return 'animals'
  if (theme === 'flowers') return 'flowers'
  if (theme === 'table') return 'table'
  return 'harvest'
}

export function farmPinSvg(kind: FarmPinKind, selected = false): string {
  const color = FARM_PIN_COLORS[kind]
  const ring = selected ? '#F5C451' : '#fff'
  return `<svg class="farm-pin-svg" viewBox="0 0 36 48" width="34" height="44" aria-hidden="true">
    <ellipse cx="18" cy="45.2" rx="7.2" ry="2.1" fill="rgba(12,16,14,0.28)"/>
    <path d="M18 2.2c-7.4 0-13.2 5.8-13.2 13.1 0 9.4 11.4 27.4 12.7 29.4a.7.7 0 0 0 1.1 0C19.8 42.7 31.2 24.7 31.2 15.3 31.2 8 25.4 2.2 18 2.2Z" fill="${color}" stroke="${ring}" stroke-width="1.8"/>
    <circle cx="18" cy="15.3" r="8.15" fill="rgba(255,255,255,0.16)"/>
    <g transform="translate(10 7.3)">${PIN_ICONS[kind]}</g>
  </svg>`
}

export function routePinSvg(stop: number): string {
  return `<svg class="farm-pin-svg" viewBox="0 0 36 48" width="36" height="46" aria-hidden="true">
    <ellipse cx="18" cy="45.2" rx="7.2" ry="2.1" fill="rgba(12,16,14,0.28)"/>
    <path d="M18 2.2c-7.4 0-13.2 5.8-13.2 13.1 0 9.4 11.4 27.4 12.7 29.4a.7.7 0 0 0 1.1 0C19.8 42.7 31.2 24.7 31.2 15.3 31.2 8 25.4 2.2 18 2.2Z" fill="#F5B73B" stroke="#FFF6D8" stroke-width="1.8"/>
    <circle cx="18" cy="15.4" r="8.2" fill="#1A1408"/>
    <text x="18" y="19.1" text-anchor="middle" font-size="11" font-weight="800" fill="#F5C451" font-family="Plus Jakarta Sans, sans-serif">${stop}</text>
  </svg>`
}
