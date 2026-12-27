import { readFileSync } from 'node:fs'

const farms = JSON.parse(readFileSync(new URL('../src/data/fincas.json', import.meta.url), 'utf8'))

if (farms.length < 105) {
  throw new Error(`Expected at least 105 farms, got ${farms.length}`)
}

for (const id of ['finca-gonzalez-guanica', 'finca-andres-rodriguez-morejon', 'fa-horti-products-utuado']) {
  if (!farms.some((farm) => farm.id === id)) throw new Error(`Missing produce farm ${id}`)
}

const overnight = farms.filter((farm) => farm.overnightStay)
if (overnight.length < 21) {
  throw new Error(`Expected at least 21 overnight farm stays, got ${overnight.length}`)
}
for (const id of ['hacienda-pomarrosa', 'hacienda-moraica', 'sandra-farms', 'hacienda-prosperidad-jayuya']) {
  const farm = farms.find((item) => item.id === id)
  if (!farm?.overnightStay || !farm.bookingUrl || !farm.lodgingType) {
    throw new Error(`Missing lodging fields on ${id}`)
  }
}

const regions = new Set(farms.map((farm) => farm.region))
for (const region of ['Metro', 'Norte', 'Este', 'Centro', 'Sur', 'Oeste']) {
  if (!regions.has(region)) throw new Error(`Missing region ${region}`)
}

const categories = new Set(farms.map((farm) => farm.category))
for (const category of ['comprar', 'entretenimiento', 'ambos']) {
  if (!categories.has(category)) throw new Error(`Missing category ${category}`)
}

const municipalities = new Set(farms.map((farm) => farm.municipality))
if (municipalities.size < 43) {
  throw new Error(`Expected at least 43 municipalities, got ${municipalities.size}`)
}

function mapsUrl(params) {
  const search = new URLSearchParams({ api: '1', travelmode: 'driving', ...params })
  return `https://www.google.com/maps/dir/?${search.toString()}`
}

const farm = farms[0]
const single = mapsUrl({ destination: farm.googleMapsQuery })
if (!single.includes('destination=Frutos+del+Guacabo')) {
  throw new Error(`Unexpected single destination URL: ${single}`)
}

const route = farms.slice(0, 3)
const fromGps = mapsUrl({
  destination: route[2].googleMapsQuery,
  waypoints: `${route[0].googleMapsQuery}|${route[1].googleMapsQuery}`,
})
const fromStop1 = mapsUrl({
  origin: route[0].googleMapsQuery,
  destination: route[2].googleMapsQuery,
  waypoints: route[1].googleMapsQuery,
})

if (fromGps.includes('origin=')) {
  throw new Error('GPS start URL should omit origin')
}
if (!fromStop1.includes('origin=')) {
  throw new Error('Stop 1 URL should include origin')
}

const ids = new Set(farms.map((item) => item.id))
const suggested = [
  ['finca-pastoreo', 'martinez-dairy', 'frutos-del-guacabo'],
  ['semila-cacao-farm', 'puraemuna', 'hato-don-benja', 'quesos-vaca-negra'],
  ['finca-neo-jibairo', 'finca-la-zafra', 'bacoa-finca-fogon', 'hacienda-munoz'],
  ['hacienda-moraica', 'hacienda-tres-picachos', 'hacienda-san-pedro', 'sandra-farms', 'hacienda-tres-angeles'],
  ['finca-don-manuel', 'finca-el-reverdecer', 'apiturismo-yauco', 'hacienda-cabezona'],
  ['jc-farm', 'finca-quintana-jorge', 'finca-don-quique', 'finca-y-productos-el-namero'],
]
for (const routeIds of suggested) {
  for (const id of routeIds) {
    if (!ids.has(id)) throw new Error(`Suggested route references missing farm ${id}`)
  }
}

function fold(value) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

function haystack(farm) {
  return fold(
    [farm.name, farm.farmerName || '', farm.description, farm.whatToBuy, farm.whatToDo, (farm.specialties || []).join(' ')].join(' '),
  )
}

const panaFarms = farms.filter((farm) => {
  const hay = haystack(farm)
  return hay.includes('entrepanas') || hay.includes('panapen') || /(?:^|[^a-z0-9])pana(?:$|[^a-z0-9])/.test(hay)
})
if (panaFarms.length < 3) {
  throw new Error(`Expected pana farms, got ${panaFarms.length}`)
}
if (panaFarms.some((farm) => /panal|empanadilla/i.test(farm.name))) {
  throw new Error('Pana matching picked up a false positive')
}

const guacabo = farms.find((farm) => farm.id === 'frutos-del-guacabo')
if (!guacabo?.specialties?.includes('Queso de Cabra')) {
  throw new Error('Frutos del Guacabo should suggest queso de cabra')
}

function farmText(farm, includeName = true) {
  return fold(
    [
      includeName ? farm.name : '',
      farm.description,
      farm.whatToBuy,
      farm.whatToDo,
      farm.reservationNote || '',
      (farm.specialties || []).join(' '),
    ].join(' '),
  )
}

function hasAny(haystack, needles) {
  return needles.some((needle) => haystack.includes(needle))
}

function hasWord(haystack, word) {
  return new RegExp(`(?:^|[^a-z0-9])${word}(?:$|[^a-z0-9])`).test(haystack)
}

function deriveActivities(farm) {
  const haystack = farmText(farm)
  const activities = []
  if (
    hasAny(haystack, [
      'animales de granja',
      'alimentar animales',
      'alimentar becerros',
      'interaccion con cabras',
      'interaccion con animales',
      'moo cuddling',
      'caballos',
      'siembra y animales',
    ])
  ) {
    activities.push('pet-animals')
  }
  if (hasAny(haystack, ['carreta', 'tractor', 'paseo en tren'])) activities.push('tractor-wagon')
  if (
    hasWord(haystack, 'tour') ||
    hasWord(haystack, 'tours') ||
    hasAny(haystack, ['recorrido', 'caminata', 'caminar entre', 'visita educativa', 'conocer colmenas'])
  ) {
    activities.push('walking-tour')
  }
  if (hasAny(haystack, ['cosechar', 'recoge frut', 'u-pick', 'dia de cosecha'])) {
    activities.push('harvest-upick')
  }
  if (
    hasAny(farmText(farm, false), [
      'flores',
      'jardin',
      'huerto',
      'plantas ornamental',
      'girasol',
      'flor de jamaica',
    ])
  ) {
    activities.push('flowers-gardens')
  }
  if (
    hasAny(haystack, [
      'almuerzo',
      'brunch',
      'pizza',
      'degust',
      'desayuno',
      'fogon',
      'coffee shop',
      'cafeteria',
      'merienda',
      'farm-to-table',
      'food truck',
    ])
  ) {
    activities.push('farm-lunch')
  }
  if (
    hasAny(haystack, ['taller', 'painting', 'yoga', 'picnic', 'workshop']) ||
    (haystack.includes('abeja') && haystack.includes('educativo'))
  ) {
    activities.push('workshops-events')
  }
  if (
    farm.category === 'comprar' ||
    farm.category === 'ambos' ||
    hasAny(haystack, ['compra directa', 'tienda', 'mercado', 'caja', 'canasta'])
  ) {
    activities.push('farm-stand')
  }
  return activities
}

const expectedActivities = {
  'frutos-del-guacabo': ['pet-animals', 'walking-tour', 'farm-lunch', 'farm-stand'],
  'hato-don-benja': ['pet-animals', 'walking-tour', 'workshops-events'],
  'la-granja-del-abuelo': ['pet-animals', 'tractor-wagon'],
  'finca-pastoreo': ['pet-animals', 'walking-tour', 'farm-lunch', 'farm-stand'],
  'entrepanas-utuado': ['pet-animals', 'walking-tour', 'farm-lunch', 'farm-stand'],
  'finca-don-manuel': ['tractor-wagon', 'farm-stand'],
  'finca-la-zafra': ['harvest-upick', 'farm-lunch', 'farm-stand'],
  'hacienda-cabezona': ['walking-tour', 'farm-stand'],
  'finca-neo-jibairo': ['walking-tour', 'flowers-gardens', 'farm-lunch', 'workshops-events', 'farm-stand'],
  'apiturismo-yauco': ['walking-tour', 'farm-lunch', 'workshops-events', 'farm-stand'],
  'martinez-dairy': ['walking-tour'],
  'finca-flores-veguilla': ['farm-stand'],
}

for (const [id, expected] of Object.entries(expectedActivities)) {
  const farm = farms.find((item) => item.id === id)
  if (!farm) throw new Error(`Missing farm ${id}`)
  const actual = deriveActivities(farm)
  if (actual.join(',') !== expected.join(',')) {
    throw new Error(`${id} activities ${actual.join(',')} !== ${expected.join(',')}`)
  }
}

if (deriveActivities(farms.find((farm) => farm.id === 'frutos-del-guacabo')).includes('harvest-upick')) {
  throw new Error('Guacabo should not be tagged as u-pick without harvest language')
}
if (deriveActivities(farms.find((farm) => farm.id === 'hacienda-cabezona')).includes('harvest-upick')) {
  throw new Error('Cabezona should not be tagged as u-pick without harvest language')
}

const EARTH_KM = 6371
const SAN_JUAN = { lat: 18.4655, lng: -66.1057 }
function toRad(degrees) {
  return (degrees * Math.PI) / 180
}
function haversineKm(a, b) {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}
function driveMinutesFromSanJuan(farm) {
  return Math.max(5, Math.round(((haversineKm(SAN_JUAN, farm) * 1.35) / 45) * 60))
}

for (const id of ['finca-pastoreo', 'el-girasolero', 'hacienda-terruno-js']) {
  const farm = farms.find((item) => item.id === id)
  const minutes = driveMinutesFromSanJuan(farm)
  if (minutes > 45) throw new Error(`${id} should be within 45 min of San Juan, got ${minutes}`)
}

console.log('OK', { farms: farms.length, pana: panaFarms.map((farm) => farm.name), single, fromGps, fromStop1 })
