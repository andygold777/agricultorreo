export const ISLAND_CENTER: [number, number] = [-66.45, 18.22]
export const ISLAND_BEARING = -10
export const ISLAND_PITCH = 48
export const FARM_PITCH = 56
export const FARM_ZOOM = 12.2
export const FLY_MS = 1300

export function islandZoom(): number {
  return window.innerWidth < 921 ? 6.9 : 8.6
}

export function islandPitch(): number {
  return window.innerWidth < 921 ? 42 : ISLAND_PITCH
}

export function islandCenter(): [number, number] {
  return window.innerWidth < 921 ? [-66.52, 18.2] : ISLAND_CENTER
}

export type MapStyleId = 'satellite' | 'relief'

export const TERRARIUM_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
export const ESRI_IMAGERY =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
export const ESRI_NATGEO =
  'https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}'
export const ESRI_TRANSPORT =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}'
export const ESRI_PLACES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'
export const MAP_ATTRIBUTION =
  'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, National Geographic, and the GIS User Community'

export const DAY_SKY = {
  'sky-color': '#8ec8f0',
  'horizon-color': '#f4ddb0',
  'fog-color': '#e7f4fb',
  'sky-horizon-blend': 0.62,
  'horizon-fog-blend': 0.22,
  'fog-ground-blend': 0.08,
  'atmosphere-blend': 0.38,
} as const

function rasterStyle(
  layers: Array<{
    id: string
    tiles: string[] | string
    opacity?: number
    brightnessMin?: number
    saturation?: number
    contrast?: number
  }>,
): {
  version: 8
  sources: Record<string, { type: 'raster'; tiles: string[]; tileSize: number; maxzoom: number }>
  layers: Array<{
    id: string
    type: 'raster'
    source: string
    paint: Record<string, number>
  }>
} {
  const sources: Record<string, { type: 'raster'; tiles: string[]; tileSize: number; maxzoom: number }> = {}
  const styleLayers: Array<{
    id: string
    type: 'raster'
    source: string
    paint: Record<string, number>
  }> = []
  for (const layer of layers) {
    sources[layer.id] = {
      type: 'raster',
      tiles: Array.isArray(layer.tiles) ? layer.tiles : [layer.tiles],
      tileSize: 256,
      maxzoom: layer.id === 'relief' ? 16 : 19,
    }
    const paint: Record<string, number> = {
      'raster-opacity': layer.opacity ?? 1,
      'raster-fade-duration': 0,
    }
    if (layer.brightnessMin != null) paint['raster-brightness-min'] = layer.brightnessMin
    if (layer.saturation != null) paint['raster-saturation'] = layer.saturation
    if (layer.contrast != null) paint['raster-contrast'] = layer.contrast
    styleLayers.push({
      id: layer.id,
      type: 'raster',
      source: layer.id,
      paint,
    })
  }
  return { version: 8, sources, layers: styleLayers }
}

export const SATELLITE_STYLE = rasterStyle([
  { id: 'satellite', tiles: ESRI_IMAGERY, brightnessMin: 0.18, saturation: 0.42, contrast: 0.08 },
  { id: 'transport', tiles: [ESRI_TRANSPORT], opacity: 0.92 },
  { id: 'places', tiles: [ESRI_PLACES], opacity: 0.95 },
])

export const RELIEF_STYLE = rasterStyle([
  { id: 'relief', tiles: ESRI_NATGEO, saturation: 0.28, contrast: 0.08 },
  { id: 'places', tiles: [ESRI_PLACES], opacity: 0.2 },
])

export function mapStyleFor(id: MapStyleId) {
  return id === 'relief' ? RELIEF_STYLE : SATELLITE_STYLE
}
