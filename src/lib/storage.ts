import type { Farm, FarmReport, ShoppingItem } from '../types'
import { normalizeFarm } from './farms'

const CUSTOM_FARMS_KEY = 'agricultorreo-custom-farms'
const FAVORITES_KEY = 'agricultorreo-favorites'
const REPORTS_KEY = 'agricultorreo-reports'
const SHOPPING_KEY = 'agricultorreo-shopping-list'
const LANG_KEY = 'agricultorreo-lang'
const THEME_KEY = 'agricultorreo-theme'

export type Theme = 'light' | 'dark'

export function loadCustomFarms(): Farm[] {
  try {
    const raw = localStorage.getItem(CUSTOM_FARMS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Farm[]
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (farm) =>
          farm &&
          typeof farm.id === 'string' &&
          typeof farm.name === 'string' &&
          typeof farm.lat === 'number' &&
          typeof farm.lng === 'number',
      )
      .map((farm) => normalizeFarm(farm))
  } catch {
    return []
  }
}

export function saveCustomFarms(farms: Farm[]): void {
  localStorage.setItem(CUSTOM_FARMS_KEY, JSON.stringify(farms))
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function saveFavorites(ids: string[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
}

export function loadReports(): FarmReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as FarmReport[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveReport(report: FarmReport): void {
  const reports = loadReports()
  reports.push(report)
  localStorage.setItem(REPORTS_KEY, JSON.stringify(reports))
}

export function loadShoppingList(): ShoppingItem[] {
  try {
    const raw = localStorage.getItem(SHOPPING_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as ShoppingItem[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item) => item && typeof item.id === 'string' && typeof item.label === 'string')
  } catch {
    return []
  }
}

export function saveShoppingList(items: ShoppingItem[]): void {
  localStorage.setItem(SHOPPING_KEY, JSON.stringify(items))
}

export function loadLang(): 'es' | 'en' {
  try {
    const raw = localStorage.getItem(LANG_KEY)
    return raw === 'en' ? 'en' : 'es'
  } catch {
    return 'es'
  }
}

export function saveLang(lang: 'es' | 'en'): void {
  localStorage.setItem(LANG_KEY, lang)
}

export function loadTheme(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY)
    if (raw === 'dark' || raw === 'light') return raw
  } catch {
    // Fall through to the system preference on first visit.
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

export function saveTheme(theme: Theme): void {
  localStorage.setItem(THEME_KEY, theme)
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1412' : '#1f8a4c')
}
