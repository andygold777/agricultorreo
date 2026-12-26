import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SEED_CHECKINS, SEED_EVENTS, SEED_FARMER_UPDATES, SEED_HARVEST_UPDATES } from './seed.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(ROOT, 'data')
const STORE_PATH = join(DATA_DIR, 'store.json')

function emptyStore() {
  return {
    farms: [],
    harvestUpdates: [...SEED_HARVEST_UPDATES],
    events: [...SEED_EVENTS],
    checkins: Object.fromEntries(
      SEED_CHECKINS.map((item) => [item.farmId, SEED_CHECKINS.filter((entry) => entry.farmId === item.farmId).length]),
    ),
    checkinRecords: [...SEED_CHECKINS],
    farmerUpdates: [...SEED_FARMER_UPDATES],
    pulses: [],
    liveSignals: { updatedAt: null, signalsByFarmId: {} },
  }
}

export function loadStore() {
  try {
    const parsed = JSON.parse(readFileSync(STORE_PATH, 'utf8'))
    return {
      farms: Array.isArray(parsed.farms) ? parsed.farms : [],
      harvestUpdates: Array.isArray(parsed.harvestUpdates)
        ? parsed.harvestUpdates
        : [...SEED_HARVEST_UPDATES],
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : [...SEED_EVENTS],
      checkins:
        parsed.checkins && typeof parsed.checkins === 'object' && Object.keys(parsed.checkins).length > 0
          ? parsed.checkins
          : emptyStore().checkins,
      checkinRecords:
        Array.isArray(parsed.checkinRecords) && parsed.checkinRecords.length > 0
          ? parsed.checkinRecords
          : [...SEED_CHECKINS],
      farmerUpdates:
        Array.isArray(parsed.farmerUpdates) && parsed.farmerUpdates.length > 0
          ? parsed.farmerUpdates
          : [...SEED_FARMER_UPDATES],
      pulses: Array.isArray(parsed.pulses) ? parsed.pulses : [],
      liveSignals:
        parsed.liveSignals && typeof parsed.liveSignals === 'object'
          ? parsed.liveSignals
          : { updatedAt: null, signalsByFarmId: {} },
    }
  } catch {
    const store = emptyStore()
    saveStore(store)
    return store
  }
}

export function saveStore(store) {
  mkdirSync(DATA_DIR, { recursive: true })
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2))
}
