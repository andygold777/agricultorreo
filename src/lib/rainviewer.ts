export interface RainViewerFrame {
  host: string
  path: string
  time: number
  tileUrl: string
}

const RADAR_SCHEME = 6

function tileUrl(host: string, path: string): string {
  return `${host}${path}/256/{z}/{x}/{y}/${RADAR_SCHEME}/1_1.png`
}

export async function fetchRainViewerFrames(limit = 6): Promise<RainViewerFrame[]> {
  try {
    const response = await fetch('https://api.rainviewer.com/public/weather-maps.json')
    if (!response.ok) return []
    const payload = (await response.json()) as {
      host?: string
      radar?: { past?: Array<{ time?: number; path?: string }> }
    }
    const host = payload.host || 'https://tilecache.rainviewer.com'
    const past = (payload.radar?.past ?? []).filter((item) => item.path && item.time)
    return past.slice(-limit).map((item) => ({
      host,
      path: item.path!,
      time: item.time!,
      tileUrl: tileUrl(host, item.path!),
    }))
  } catch {
    return []
  }
}

export async function fetchRainViewerFrame(): Promise<RainViewerFrame | null> {
  const frames = await fetchRainViewerFrames(1)
  return frames[0] ?? null
}

export function formatRadarTime(unixSeconds: number, lang: 'es' | 'en'): string {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-PR', {
    timeZone: 'America/Puerto_Rico',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(unixSeconds * 1000))
}
