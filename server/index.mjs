import express from 'express'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadStore, saveStore } from './store.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const PORT = Number(process.env.PORT || (process.env.AGRI_API_ONLY ? 8787 : 4173))
const apiOnly = process.env.AGRI_API_ONLY === '1'

function baseFarmCount() {
  try {
    const farms = JSON.parse(readFileSync(join(ROOT, 'src/data/fincas.json'), 'utf8'))
    return Array.isArray(farms) ? farms.length : 0
  } catch {
    return 0
  }
}

function catalogTownCount() {
  try {
    const farms = JSON.parse(readFileSync(join(ROOT, 'src/data/fincas.json'), 'utf8'))
    return Array.isArray(farms) ? new Set(farms.map((farm) => farm.municipality)).size : 0
  } catch {
    return 0
  }
}

function marketCount() {
  try {
    const source = readFileSync(join(ROOT, 'src/data/markets.ts'), 'utf8')
    return (source.match(/id: 'mercado-/g) || []).length
  } catch {
    return 0
  }
}

function pescaderiaCount() {
  try {
    const items = JSON.parse(readFileSync(join(ROOT, 'src/data/pescaderias.json'), 'utf8'))
    return Array.isArray(items) ? items.length : 0
  } catch {
    return 0
  }
}

function totalFarmCount() {
  const store = loadStore()
  return baseFarmCount() + store.farms.length
}

const app = express()
app.use(express.json({ limit: '10mb' }))
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Sync-Key')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})

function clean(value, max = 280) {
  return String(value ?? '')
    .trim()
    .slice(0, max)
}

function digits(value) {
  return String(value ?? '').replace(/\D/g, '').slice(0, 15)
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    farms: totalFarmCount(),
    markets: marketCount(),
    pescaderias: pescaderiaCount(),
    towns: catalogTownCount(),
    service: 'agricultorreo',
  })
})

app.get('/api/farms', (_req, res) => {
  const store = loadStore()
  res.json({ farms: store.farms })
})

app.post('/api/farms', (req, res) => {
  const body = req.body ?? {}
  const name = clean(body.name, 80)
  const municipality = clean(body.municipality, 60)
  const lat = Number(body.lat)
  const lng = Number(body.lng)
  if (!name || !municipality || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    res.status(400).json({ error: 'name, municipality, lat, and lng are required' })
    return
  }

  const store = loadStore()
  const id = clean(body.id, 80) || `custom-${Date.now()}`
  const farm = {
    ...body,
    id,
    name,
    municipality,
    lat,
    lng,
    custom: true,
  }
  store.farms = [farm, ...store.farms.filter((item) => item.id !== id)]
  saveStore(store)
  res.status(201).json({ farm })
})

app.get('/api/harvest-updates', (_req, res) => {
  const store = loadStore()
  const updates = [...store.harvestUpdates].sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt)),
  )
  res.json({ updates })
})

app.post('/api/harvest-updates', (req, res) => {
  const body = req.body ?? {}
  const farmName = clean(body.farmName, 80)
  const municipality = clean(body.municipality, 60)
  const message = clean(body.message, 280)
  if (!farmName || !municipality || !message) {
    res.status(400).json({ error: 'farmName, municipality, and message are required' })
    return
  }

  const update = {
    id: `cosecha-${Date.now()}`,
    farmId: clean(body.farmId, 80),
    farmName,
    municipality,
    message,
    messageEn: clean(body.messageEn, 280),
    deal: clean(body.deal, 80),
    whatsapp: digits(body.whatsapp),
    example: false,
    createdAt: new Date().toISOString(),
  }
  const store = loadStore()
  store.harvestUpdates = [update, ...store.harvestUpdates]
  saveStore(store)
  res.status(201).json({ update })
})

app.get('/api/events', (_req, res) => {
  const store = loadStore()
  const events = [...store.events].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  res.json({ events })
})

app.post('/api/events', (req, res) => {
  const body = req.body ?? {}
  const title = clean(body.title, 80)
  const farmName = clean(body.farmName, 80)
  const municipality = clean(body.municipality, 60)
  const message = clean(body.message, 280)
  if (!title || !farmName || !municipality || !message) {
    res.status(400).json({ error: 'title, farmName, municipality, and message are required' })
    return
  }

  const event = {
    id: `evento-${Date.now()}`,
    title,
    titleEn: clean(body.titleEn, 80),
    farmId: clean(body.farmId, 80),
    farmName,
    municipality,
    whenLabel: clean(body.whenLabel, 80) || 'Fin de semana · confirma horario',
    whenLabelEn: clean(body.whenLabelEn, 80),
    message,
    messageEn: clean(body.messageEn, 280),
    whatsapp: digits(body.whatsapp),
    example: false,
    createdAt: new Date().toISOString(),
  }
  const store = loadStore()
  store.events = [event, ...store.events]
  saveStore(store)
  res.status(201).json({ event })
})

const PRACTICAL_TAGS = ['ath_movil', 'low_car', 'needs_4x4', 'kid_friendly', 'arrive_early', 'shaded_breezy']

function farmCheckins(store, farmId) {
  return (store.checkinRecords ?? [])
    .filter((item) => item && item.farmId === farmId)
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

function tagCounts(records) {
  const counts = Object.fromEntries(PRACTICAL_TAGS.map((tag) => [tag, 0]))
  for (const record of records) {
    for (const tag of record.tags ?? []) {
      if (tag in counts) counts[tag] += 1
    }
  }
  return counts
}

function checkinPayload(store, farmId) {
  const records = farmCheckins(store, farmId)
  const visits = Math.max(Number(store.checkins[farmId] || 0), records.length)
  return {
    farmId,
    visits,
    tagCounts: tagCounts(records),
    checkins: records.slice(0, 12),
  }
}

app.get('/api/farms/:id/checkins', (req, res) => {
  const id = clean(req.params.id, 80)
  if (!id) {
    res.status(400).json({ error: 'farm id is required' })
    return
  }
  res.json(checkinPayload(loadStore(), id))
})

app.post('/api/farms/:id/checkin', (req, res) => {
  const id = clean(req.params.id, 80)
  if (!id) {
    res.status(400).json({ error: 'farm id is required' })
    return
  }
  const body = req.body ?? {}
  const photo = String(body.photoDataUrl ?? '')
  if (photo && !(photo.startsWith('data:image/') || photo.startsWith('https://'))) {
    res.status(400).json({ error: 'photoDataUrl must be an image data URL or https URL' })
    return
  }
  const record = {
    id: `checkin-${Date.now()}`,
    farmId: id,
    visitorName: clean(body.visitorName, 60),
    photoDataUrl: photo.slice(0, 2_500_000),
    boughtToday: clean(body.boughtToday, 140),
    roadTip: clean(body.roadTip, 180),
    tags: Array.isArray(body.tags) ? body.tags.filter((tag) => PRACTICAL_TAGS.includes(tag)) : [],
    verified: Boolean(body.verified),
    lat: Number.isFinite(Number(body.lat)) ? Number(body.lat) : undefined,
    lng: Number.isFinite(Number(body.lng)) ? Number(body.lng) : undefined,
    temperatureF: Number.isFinite(Number(body.temperatureF)) ? Math.round(Number(body.temperatureF)) : undefined,
    createdAt: new Date().toISOString(),
  }
  const store = loadStore()
  store.checkinRecords = [record, ...(store.checkinRecords ?? [])]
  store.checkins[id] = Number(store.checkins[id] || 0) + 1
  saveStore(store)
  res.status(201).json({ ...checkinPayload(store, id), checkin: record })
})

app.get('/api/checkins/pulse', (_req, res) => {
  const store = loadStore()
  const farmIds = [
    ...new Set(
      (store.checkinRecords ?? [])
        .filter((item) => item && item.farmId && item.photoDataUrl)
        .map((item) => item.farmId),
    ),
  ]
  res.json({ farmIds })
})

const FARMER_HARVESTS = [
  'cafe',
  'gandules',
  'parcha',
  'platano',
  'aguacate',
  'miel',
  'queso',
  'recao',
  'flores',
  'calabaza',
  'citricos',
]
const FARMER_ACTIVITIES = ['walk', 'animals', 'harvest', 'lunch', 'tractor', 'flowers', 'event']
const FARMER_STATUS = ['normal', 'open', 'closed']

app.get('/api/farmer-updates', (_req, res) => {
  const store = loadStore()
  const updates = [...(store.farmerUpdates ?? [])].sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt)),
  )
  res.json({ updates })
})

function saveFarmerUpdate(id, body, res) {
  const photo = String(body.photoDataUrl ?? '')
  if (photo && !(photo.startsWith('data:image/') || photo.startsWith('https://'))) {
    res.status(400).json({ error: 'photoDataUrl must be an image data URL or https URL' })
    return
  }
  const liveStatus = FARMER_STATUS.includes(body.liveStatus) ? body.liveStatus : 'normal'
  const update = {
    id: `farmer-${Date.now()}`,
    farmId: id,
    farmName: clean(body.farmName, 80),
    municipality: clean(body.municipality, 60),
    harvests: Array.isArray(body.harvests) ? body.harvests.filter((item) => FARMER_HARVESTS.includes(item)) : [],
    customHarvest: clean(body.customHarvest, 140),
    photoDataUrl: photo.slice(0, 2_500_000),
    activities: Array.isArray(body.activities)
      ? body.activities.filter((item) => FARMER_ACTIVITIES.includes(item))
      : [],
    notice: clean(body.notice, 180),
    liveStatus,
    surplusThisWeek: Boolean(body.surplusThisWeek),
    surplusNote: clean(body.surplusNote, 140),
    surplusPriceNote: clean(body.surplusPriceNote, 80),
    createdAt: new Date().toISOString(),
  }
  const store = loadStore()
  store.farmerUpdates = [update, ...(store.farmerUpdates ?? []).filter((item) => item.farmId !== id)]
  saveStore(store)
  res.status(201).json({ update, updates: store.farmerUpdates })
}

app.post('/api/farms/:id/farmer-update', (req, res) => {
  const id = clean(req.params.id, 80)
  if (!id) {
    res.status(400).json({ error: 'farm id is required' })
    return
  }
  saveFarmerUpdate(id, req.body ?? {}, res)
})

const PULSE_TAGS = ['open', 'harvest', 'ath', 'closed', 'low_car', 'needs_4x4']

function readSeedSignals() {
  try {
    return JSON.parse(readFileSync(join(ROOT, 'public/data/live-signals.json'), 'utf8'))
  } catch {
    return { updatedAt: new Date().toISOString(), signalsByFarmId: {} }
  }
}

function liveStatusPayload(store) {
  const seed = readSeedSignals()
  const stored = store.liveSignals?.signalsByFarmId && typeof store.liveSignals.signalsByFarmId === 'object'
    ? store.liveSignals.signalsByFarmId
    : {}
  return {
    updatedAt: store.liveSignals?.updatedAt || seed.updatedAt || new Date().toISOString(),
    farms: totalFarmCount(),
    markets: marketCount(),
    pescaderias: pescaderiaCount(),
    towns: catalogTownCount(),
    signalsByFarmId: { ...(seed.signalsByFarmId ?? {}), ...stored },
    pulses: [...(store.pulses ?? [])].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    farmerUpdates: [...(store.farmerUpdates ?? [])].sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    ),
    surplusAlerts: (store.farmerUpdates ?? [])
      .filter((item) => item?.surplusThisWeek)
      .map((item) => ({
        farmId: item.farmId,
        note: item.surplusNote || '',
        priceNote: item.surplusPriceNote || '',
        createdAt: item.createdAt,
      })),
  }
}

app.get('/api/live-status', (_req, res) => {
  res.json(liveStatusPayload(loadStore()))
})

app.post('/api/pulse', (req, res) => {
  const body = req.body ?? {}
  const placeId = clean(body.placeId, 80)
  const placeType =
    body.placeType === 'market' || body.placeType === 'pescaderia' ? body.placeType : 'farm'
  if (!placeId) {
    res.status(400).json({ error: 'placeId is required' })
    return
  }
  const pulse = {
    id: `pulse-${Date.now()}`,
    placeId,
    placeType,
    tags: Array.isArray(body.tags) ? body.tags.filter((tag) => PULSE_TAGS.includes(tag)) : [],
    createdAt: new Date().toISOString(),
  }
  const store = loadStore()
  store.pulses = [pulse, ...(store.pulses ?? [])].slice(0, 400)
  saveStore(store)
  res.status(201).json({ pulse, pulses: store.pulses })
})

app.post('/api/farmer-update', (req, res) => {
  const body = req.body ?? {}
  const id = clean(body.farmId, 80)
  if (!id) {
    res.status(400).json({ error: 'farmId is required' })
    return
  }
  saveFarmerUpdate(id, body, res)
})

app.post('/api/live-signals', (req, res) => {
  const expected = process.env.SYNC_API_KEY
  if (expected) {
    const header = String(req.headers.authorization || '')
    const bearer = header.startsWith('Bearer ') ? header.slice(7) : ''
    const key = bearer || String(req.headers['x-sync-key'] || '')
    if (key !== expected) {
      res.status(401).json({ error: 'invalid sync key' })
      return
    }
  }
  const body = req.body ?? {}
  const signals = body.signalsByFarmId
  if (!signals || typeof signals !== 'object') {
    res.status(400).json({ error: 'signalsByFarmId is required' })
    return
  }
  const store = loadStore()
  store.liveSignals = {
    updatedAt: clean(body.updatedAt, 40) || new Date().toISOString(),
    signalsByFarmId: signals,
  }
  saveStore(store)
  res.json(liveStatusPayload(store))
})

app.get('/api/stats', (_req, res) => {
  const store = loadStore()
  const visits = store.checkins
  const totalCheckins = Object.values(visits).reduce((sum, value) => sum + Number(value || 0), 0)
  res.json({
    ok: true,
    visits,
    totalCheckins,
    communityFarms: store.farms.length,
    harvestUpdates: store.harvestUpdates.length,
    events: store.events.length,
    farms: baseFarmCount() + store.farms.length,
    towns: catalogTownCount(),
    markets: marketCount(),
    pescaderias: pescaderiaCount(),
  })
})

if (!apiOnly && existsSync(DIST)) {
  app.use(express.static(DIST))
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) {
      next()
      return
    }
    res.sendFile(join(DIST, 'index.html'))
  })
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Agricultorreo ${apiOnly ? 'API' : 'app'} listening on http://127.0.0.1:${PORT}`)
})
