const ROUTE_LOG_KEY = 'agricultorreo-route-log'

export function loadRouteLog(): number {
  try {
    const raw = localStorage.getItem(ROUTE_LOG_KEY)
    const value = raw ? Number(raw) : 0
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0
  } catch {
    return 0
  }
}

export function bumpRouteLog(): number {
  const next = loadRouteLog() + 1
  try {
    localStorage.setItem(ROUTE_LOG_KEY, String(next))
  } catch {
    // Keep the in-memory count even if storage is unavailable.
  }
  return next
}
