import type { FarmRegion } from '../types'
import municipiosGeo from '../data/pr-municipios.json'
import { fold } from './text'

export interface Pueblo {
  name: string
  lat: number
  lng: number
  region: FarmRegion
}

export const PR_PUEBLOS: Pueblo[] = [
  { name: 'Adjuntas', lat: 18.1627, lng: -66.7221, region: 'Centro' },
  { name: 'Aguada', lat: 18.3794, lng: -67.1885, region: 'Oeste' },
  { name: 'Aguadilla', lat: 18.4274, lng: -67.1541, region: 'Oeste' },
  { name: 'Aguas Buenas', lat: 18.2569, lng: -66.1029, region: 'Metro' },
  { name: 'Aibonito', lat: 18.14, lng: -66.266, region: 'Centro' },
  { name: 'Añasco', lat: 18.2827, lng: -67.1396, region: 'Oeste' },
  { name: 'Arecibo', lat: 18.4724, lng: -66.7157, region: 'Norte' },
  { name: 'Arroyo', lat: 17.9658, lng: -66.0613, region: 'Sur' },
  { name: 'Barceloneta', lat: 18.4505, lng: -66.5385, region: 'Norte' },
  { name: 'Barranquitas', lat: 18.1866, lng: -66.3063, region: 'Centro' },
  { name: 'Bayamón', lat: 18.3986, lng: -66.1557, region: 'Metro' },
  { name: 'Cabo Rojo', lat: 18.0866, lng: -67.1457, region: 'Oeste' },
  { name: 'Caguas', lat: 18.2341, lng: -66.0485, region: 'Metro' },
  { name: 'Camuy', lat: 18.4838, lng: -66.8449, region: 'Norte' },
  { name: 'Canóvanas', lat: 18.3791, lng: -65.9013, region: 'Este' },
  { name: 'Carolina', lat: 18.3808, lng: -65.9574, region: 'Metro' },
  { name: 'Cataño', lat: 18.4413, lng: -66.1182, region: 'Metro' },
  { name: 'Cayey', lat: 18.1119, lng: -66.166, region: 'Centro' },
  { name: 'Ceiba', lat: 18.2638, lng: -65.6488, region: 'Este' },
  { name: 'Ciales', lat: 18.3361, lng: -66.4688, region: 'Centro' },
  { name: 'Cidra', lat: 18.1758, lng: -66.1613, region: 'Centro' },
  { name: 'Coamo', lat: 18.08, lng: -66.3579, region: 'Sur' },
  { name: 'Comerío', lat: 18.218, lng: -66.226, region: 'Centro' },
  { name: 'Corozal', lat: 18.3411, lng: -66.3168, region: 'Norte' },
  { name: 'Culebra', lat: 18.303, lng: -65.301, region: 'Este' },
  { name: 'Dorado', lat: 18.4588, lng: -66.2677, region: 'Norte' },
  { name: 'Fajardo', lat: 18.3258, lng: -65.6524, region: 'Este' },
  { name: 'Florida', lat: 18.3625, lng: -66.5613, region: 'Norte' },
  { name: 'Guánica', lat: 17.9716, lng: -66.908, region: 'Sur' },
  { name: 'Guayama', lat: 17.9841, lng: -66.1138, region: 'Sur' },
  { name: 'Guayanilla', lat: 18.0191, lng: -66.7918, region: 'Sur' },
  { name: 'Guaynabo', lat: 18.3575, lng: -66.111, region: 'Metro' },
  { name: 'Gurabo', lat: 18.2544, lng: -65.9729, region: 'Este' },
  { name: 'Hatillo', lat: 18.4863, lng: -66.8254, region: 'Norte' },
  { name: 'Hormigueros', lat: 18.1397, lng: -67.1274, region: 'Oeste' },
  { name: 'Humacao', lat: 18.1497, lng: -65.8274, region: 'Este' },
  { name: 'Isabela', lat: 18.5008, lng: -67.0243, region: 'Oeste' },
  { name: 'Jayuya', lat: 18.2186, lng: -66.5916, region: 'Centro' },
  { name: 'Juana Díaz', lat: 18.0525, lng: -66.5066, region: 'Sur' },
  { name: 'Juncos', lat: 18.2275, lng: -65.921, region: 'Este' },
  { name: 'Lajas', lat: 18.0499, lng: -67.0593, region: 'Oeste' },
  { name: 'Lares', lat: 18.2947, lng: -66.8771, region: 'Centro' },
  { name: 'Las Marías', lat: 18.2519, lng: -66.9913, region: 'Oeste' },
  { name: 'Las Piedras', lat: 18.183, lng: -65.8663, region: 'Este' },
  { name: 'Loíza', lat: 18.4313, lng: -65.8785, region: 'Este' },
  { name: 'Luquillo', lat: 18.3725, lng: -65.7166, region: 'Este' },
  { name: 'Manatí', lat: 18.4277, lng: -66.4921, region: 'Norte' },
  { name: 'Maricao', lat: 18.1808, lng: -66.9799, region: 'Oeste' },
  { name: 'Maunabo', lat: 18.0072, lng: -65.8993, region: 'Este' },
  { name: 'Mayagüez', lat: 18.2013, lng: -67.1397, region: 'Oeste' },
  { name: 'Moca', lat: 18.3947, lng: -67.1132, region: 'Oeste' },
  { name: 'Morovis', lat: 18.3258, lng: -66.4066, region: 'Centro' },
  { name: 'Naguabo', lat: 18.2116, lng: -65.7349, region: 'Este' },
  { name: 'Naranjito', lat: 18.3008, lng: -66.2449, region: 'Centro' },
  { name: 'Orocovis', lat: 18.2269, lng: -66.391, region: 'Centro' },
  { name: 'Patillas', lat: 18.0064, lng: -66.0157, region: 'Sur' },
  { name: 'Peñuelas', lat: 18.0591, lng: -66.721, region: 'Sur' },
  { name: 'Ponce', lat: 18.0111, lng: -66.6141, region: 'Sur' },
  { name: 'Quebradillas', lat: 18.4738, lng: -66.9385, region: 'Norte' },
  { name: 'Rincón', lat: 18.3402, lng: -67.25, region: 'Oeste' },
  { name: 'Río Grande', lat: 18.3802, lng: -65.8313, region: 'Este' },
  { name: 'Sabana Grande', lat: 18.0777, lng: -66.9605, region: 'Oeste' },
  { name: 'Salinas', lat: 17.9775, lng: -66.2979, region: 'Sur' },
  { name: 'San Germán', lat: 18.0816, lng: -67.0449, region: 'Oeste' },
  { name: 'San Juan', lat: 18.4655, lng: -66.1057, region: 'Metro' },
  { name: 'San Lorenzo', lat: 18.1894, lng: -65.961, region: 'Este' },
  { name: 'San Sebastián', lat: 18.3369, lng: -66.9902, region: 'Oeste' },
  { name: 'Santa Isabel', lat: 17.9661, lng: -66.4049, region: 'Sur' },
  { name: 'Toa Alta', lat: 18.3883, lng: -66.2482, region: 'Metro' },
  { name: 'Toa Baja', lat: 18.4439, lng: -66.2596, region: 'Metro' },
  { name: 'Trujillo Alto', lat: 18.3547, lng: -66.0074, region: 'Metro' },
  { name: 'Utuado', lat: 18.2655, lng: -66.7005, region: 'Centro' },
  { name: 'Vega Alta', lat: 18.4122, lng: -66.3313, region: 'Norte' },
  { name: 'Vega Baja', lat: 18.4444, lng: -66.3877, region: 'Norte' },
  { name: 'Vieques', lat: 18.1263, lng: -65.4401, region: 'Este' },
  { name: 'Villalba', lat: 18.1272, lng: -66.4921, region: 'Sur' },
  { name: 'Yabucoa', lat: 18.0505, lng: -65.8793, region: 'Este' },
  { name: 'Yauco', lat: 18.0349, lng: -66.8499, region: 'Sur' },
]

export const PR_PUEBLO_COUNT = PR_PUEBLOS.length

export function findPueblo(name: string): Pueblo | undefined {
  const key = fold(name)
  return PR_PUEBLOS.find((pueblo) => fold(pueblo.name) === key)
}

/** Mainland Puerto Rico plus Vieques and Culebra. Mona and Desecheo stay out of frame. */
export const PR_BOUNDS_GEO = {
  minLng: -67.29,
  maxLng: -65.21,
  minLat: 17.86,
  maxLat: 18.53,
}

const LNG_SCALE = Math.cos((18.19 * Math.PI) / 180)
const OFFSHORE_LNG = -67.32

interface MunicipioGeometry {
  type: 'Polygon' | 'MultiPolygon'
  coordinates: number[][][] | number[][][][]
}

interface MunicipioFeature {
  properties: { name: string }
  geometry: MunicipioGeometry
}

interface MunicipioCollection {
  features: MunicipioFeature[]
}

const MUNICIPIOS = municipiosGeo as MunicipioCollection

export interface MunicipioShape {
  name: string
  path: string
  centroid: { x: number; y: number }
}

interface MapLayout {
  scale: number
  ox: number
  oy: number
}

function mapLayout(width: number, height: number, pad: number): MapLayout {
  const geoW = (PR_BOUNDS_GEO.maxLng - PR_BOUNDS_GEO.minLng) * LNG_SCALE
  const geoH = PR_BOUNDS_GEO.maxLat - PR_BOUNDS_GEO.minLat
  const innerW = Math.max(1, width - pad * 2)
  const innerH = Math.max(1, height - pad * 2)
  const scale = Math.min(innerW / geoW, innerH / geoH)
  const drawW = geoW * scale
  const drawH = geoH * scale
  return {
    scale,
    ox: pad + (innerW - drawW) / 2,
    oy: pad + (innerH - drawH) / 2,
  }
}

export function puertoRicoMapSize(width: number, pad = 16): { width: number; height: number } {
  const geoW = (PR_BOUNDS_GEO.maxLng - PR_BOUNDS_GEO.minLng) * LNG_SCALE
  const geoH = PR_BOUNDS_GEO.maxLat - PR_BOUNDS_GEO.minLat
  const innerW = Math.max(1, width - pad * 2)
  const height = Math.round(pad * 2 + innerW * (geoH / geoW))
  return { width, height }
}

export function projectPuertoRico(
  lat: number,
  lng: number,
  width: number,
  height: number,
  pad = 18,
): { x: number; y: number } {
  const { scale, ox, oy } = mapLayout(width, height, pad)
  return {
    x: ox + (lng - PR_BOUNDS_GEO.minLng) * LNG_SCALE * scale,
    y: oy + (PR_BOUNDS_GEO.maxLat - lat) * scale,
  }
}

function polygonsOf(geometry: MunicipioGeometry): number[][][][] {
  if (geometry.type === 'Polygon') return [geometry.coordinates as number[][][]]
  return geometry.coordinates as number[][][][]
}

function ringIsOffshore(ring: number[][]): boolean {
  return ring.length > 0 && ring.every((point) => point[0] < OFFSHORE_LNG)
}

function ringPath(ring: number[][], width: number, height: number, pad: number): string {
  return (
    ring
      .map((point, index) => {
        const projected = projectPuertoRico(point[1], point[0], width, height, pad)
        return `${index === 0 ? 'M' : 'L'}${projected.x.toFixed(2)},${projected.y.toFixed(2)}`
      })
      .join(' ') + ' Z'
  )
}

function ringCentroid(ring: number[][]): { lat: number; lng: number } {
  let lng = 0
  let lat = 0
  const count = Math.max(1, ring.length - 1)
  for (let index = 0; index < count; index += 1) {
    lng += ring[index][0]
    lat += ring[index][1]
  }
  return { lng: lng / count, lat: lat / count }
}

export function puertoRicoMunicipioPaths(
  width: number,
  height: number,
  pad = 16,
): MunicipioShape[] {
  return MUNICIPIOS.features.map((feature) => {
    const rings: number[][][] = []
    for (const polygon of polygonsOf(feature.geometry)) {
      for (const ring of polygon) {
        if (!ringIsOffshore(ring)) rings.push(ring)
      }
    }
    const path = rings.map((ring) => ringPath(ring, width, height, pad)).join(' ')
    const pueblo = findPueblo(feature.properties.name)
    const fallback = rings[0] ? ringCentroid(rings[0]) : { lat: 18.2, lng: -66.4 }
    const centroid = projectPuertoRico(
      pueblo?.lat ?? fallback.lat,
      pueblo?.lng ?? fallback.lng,
      width,
      height,
      pad,
    )
    return { name: feature.properties.name, path, centroid }
  })
}

export function puertoRicoOutlinePath(width: number, height: number, pad = 16): string {
  return puertoRicoMunicipioPaths(width, height, pad)
    .map((shape) => shape.path)
    .join(' ')
}
