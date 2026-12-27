export type FarmCategory = 'comprar' | 'entretenimiento' | 'ambos'
export type FarmSize = 'pequena' | 'mediana' | 'grande'
export type FarmRegion = 'Metro' | 'Norte' | 'Este' | 'Centro' | 'Sur' | 'Oeste'
export type Lang = 'es' | 'en'

export type ActivityId =
  | 'pet-animals'
  | 'tractor-wagon'
  | 'walking-tour'
  | 'harvest-upick'
  | 'flowers-gardens'
  | 'farm-lunch'
  | 'workshops-events'
  | 'farm-stand'

export type ExperienceChipId =
  | ActivityId
  | 'cafe-altura'
  | 'cacao-chocolate'
  | 'quesos-vaquerias'
  | 'miel-abejas'
  | 'cajas-agricolas'

export interface Farm {
  id: string
  name: string
  farmerName?: string
  municipality: string
  region: FarmRegion
  category: FarmCategory
  farmSize: FarmSize
  specialties: string[]
  description: string
  whatToBuy: string
  whatToDo: string
  address: string
  googleMapsQuery: string
  lat: number
  lng: number
  phone?: string
  email?: string
  website?: string
  social?: string
  reservationNote?: string
  hours?: string
  source?: string
  custom?: boolean
  activities: ActivityId[]
  overnightStay?: boolean
  lodgingType?: string
  lodgingDescription?: string
  lodgingDescriptionEn?: string
  bookingUrl?: string
}

export type PracticalTagId =
  | 'ath_movil'
  | 'low_car'
  | 'needs_4x4'
  | 'kid_friendly'
  | 'arrive_early'
  | 'shaded_breezy'

export interface CommunityCheckIn {
  id: string
  farmId: string
  visitorName?: string
  photoDataUrl?: string
  boughtToday?: string
  roadTip?: string
  tags: PracticalTagId[]
  createdAt: string
  verified?: boolean
  lat?: number
  lng?: number
  temperatureF?: number
}

export type FarmerLiveStatus = 'normal' | 'open' | 'closed'

export interface FarmerUpdate {
  id: string
  farmId: string
  farmName: string
  municipality: string
  harvests: string[]
  customHarvest?: string
  photoDataUrl?: string
  activities: string[]
  notice?: string
  liveStatus: FarmerLiveStatus
  surplusThisWeek?: boolean
  surplusNote?: string
  surplusPriceNote?: string
  createdAt: string
}

export type TrustKind = 'live' | 'verified' | 'confirm'

export type LiveSignalStatus = 'live' | 'verified' | 'confirm'

export interface SurplusAlert {
  active: boolean
  note: string
  noteEn?: string
  priceNote?: string
}

export interface LiveSignal {
  status: LiveSignalStatus
  lastVerifiedAt: string | null
  sources: string[]
  recentReviewSnippet?: string
  surplusAlert?: SurplusAlert | null
  weeklyHarvest?: string[]
}

export interface LiveSignalsFile {
  updatedAt: string
  signalsByFarmId: Record<string, LiveSignal>
}

export type PulseTag = 'open' | 'harvest' | 'ath' | 'closed' | 'low_car' | 'needs_4x4'

export interface CommunityPulse {
  id: string
  placeId: string
  placeType: 'farm' | 'market' | 'pescaderia'
  tags: PulseTag[]
  createdAt: string
}

export interface MarketHours {
  days: number[]
  start: string
  end: string
}

export interface FarmersMarket {
  id: string
  name: string
  nameEn: string
  municipality: string
  region: FarmRegion
  address: string
  googleMapsQuery: string
  lat: number
  lng: number
  scheduleEs: string
  scheduleEn: string
  hours: MarketHours[]
  weeksOfMonth?: number[]
  confirmHours?: boolean
  products: string[]
  productsEn: string[]
  farmersNote: string
  farmersNoteEn: string
  phone?: string
  website?: string
  social?: string
  source: string
}

export interface Pescaderia {
  id: string
  name: string
  municipality: string
  region: FarmRegion
  lat: number
  lng: number
  address: string
  scheduleText: string
  scheduleTextEn: string
  phone: string
  website: string
  instagram: string
  products: string[]
  highlights: string
  highlightsEn: string
  sourceUrl: string
}

export interface FieldAlbumItem {
  id: string
  farmId: string
  farmName: string
  municipality: string
  imageDataUrl: string
  verified?: boolean
  createdAt: string
}

export type CategoryFilter = 'todas' | FarmCategory
export type RegionFilter = 'toda' | FarmRegion
export type SizeFilter = 'todas' | FarmSize
export type RadiusFilter = 'toda' | 15 | 30
export type SortMode = 'isla' | 'cerca'
export type ProductChipId =
  | 'cafe'
  | 'cacao'
  | 'vegetales'
  | 'frutas'
  | 'quesos'
  | 'miel'
  | 'huevos'
  | 'hidroponico'
  | 'viandas'
  | 'cajas'
  | 'animales'

export type HarvestId =
  | 'pana'
  | 'cafe-altura'
  | 'cacao-boricua'
  | 'quesos-artesanales'
  | 'miel-cruda'
  | 'frutas-tropicales'
  | 'vegetales-organicos'
  | 'huevos-lacteos'
  | 'cajas-agricolas'

export type FarmTagId =
  | 'organico'
  | 'hidroponico'
  | 'cajas'
  | 'tours'
  | 'ninos'

export interface ShoppingItem {
  id: string
  label: string
  farmId?: string
  farmName?: string
  checked: boolean
  custom?: boolean
}

export interface SuggestedRoute {
  id: string
  name: string
  nameEn: string
  emoji: string
  blurb: string
  blurbEn: string
  farmIds: string[]
}

export interface NewFarmInput {
  name: string
  farmerName: string
  municipality: string
  region: FarmRegion
  category: FarmCategory
  farmSize: FarmSize
  specialties: string
  phone: string
  notes: string
  activities: ActivityId[]
  lat?: number
  lng?: number
}

export interface UserOrigin {
  lat: number
  lng: number
  label: string
  source: 'gps' | 'pueblo'
}

export interface FarmReport {
  farmId: string
  farmName: string
  note: string
  createdAt: string
}

export interface HarvestUpdate {
  id: string
  farmId?: string
  farmName: string
  municipality: string
  message: string
  messageEn?: string
  deal?: string
  whatsapp?: string
  example?: boolean
  createdAt: string
}

export interface PassportCheckIn {
  farmId: string
  farmName: string
  municipality: string
  region: FarmRegion
  visitedAt: string
  note?: string
}

export interface CommunityStats {
  visits: Record<string, number>
  totalCheckins: number
  communityFarms: number
  harvestUpdates: number
  farms?: number
  towns?: number
  events?: number
}

export type AppMode = 'explorar' | 'planear' | 'comunidad'
export type PlanTab = 'chinchorreo' | 'dia' | 'finde'
export type CommunityTab = 'pueblos' | 'album' | 'vivo'

export type ConsumerChip =
  | 'todo'
  | 'compra-semana'
  | 'mercados-hoy'
  | 'pescaderias'
  | 'quedarse'
  | 'excedente'
  | 'animales'
  | 'cafe-cacao'
  | 'cosecha'
  | 'almuerzo'
  | 'flores'
  | 'tours'
  | 'compra'

export interface CommunityEvent {
  id: string
  title: string
  titleEn?: string
  farmName: string
  farmId?: string
  municipality: string
  whenLabel: string
  whenLabelEn?: string
  message: string
  messageEn?: string
  whatsapp?: string
  example?: boolean
  createdAt: string
}
