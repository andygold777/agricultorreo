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

export const CARTO_VOYAGER = 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json'
export const CARTO_DARK_MATTER = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
export const TERRARIUM_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
export const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
