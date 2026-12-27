import type { LucideIcon } from 'lucide-react'
import {
  Award,
  BedDouble,
  Beef,
  Coffee,
  Fish,
  Compass,
  Flower2,
  Footprints,
  Heart,
  Leaf,
  Navigation,
  PanelLeftClose,
  PanelLeftOpen,
  Route,
  ShoppingBag,
  ShoppingBasket,
  SlidersHorizontal,
  Sprout,
  Wheat,
  Sun,
  Moon,
  Utensils,
} from 'lucide-react'
import type { ConsumerChip } from '../types'
import type { FarmPinKind } from '../lib/farmPins'
import type { SeasonItemId } from '../lib/season'
import type { WeekendCollectionId } from '../lib/weekend'
import type { AppMode } from '../types'

export const MODE_ICONS: Record<AppMode, LucideIcon> = {
  explorar: Compass,
  planear: Route,
  comunidad: Award,
}

export const CONSUMER_ICONS: Record<ConsumerChip, LucideIcon> = {
  todo: Compass,
  'compra-semana': ShoppingBag,
  'mercados-hoy': ShoppingBasket,
  pescaderias: Fish,
  quedarse: BedDouble,
  excedente: Wheat,
  animales: Beef,
  'cafe-cacao': Coffee,
  cosecha: Wheat,
  almuerzo: Utensils,
  flores: Flower2,
  tours: Footprints,
  compra: ShoppingBag,
}

export const PIN_ICONS: Record<FarmPinKind, LucideIcon> = {
  cafe: Coffee,
  animals: Beef,
  harvest: Sprout,
  flowers: Flower2,
  table: Utensils,
}

export const SEASON_ICONS: Record<SeasonItemId, LucideIcon> = {
  'cafe-cordillera': Coffee,
  'citricos-aguacate': Sun,
  viandas: Wheat,
  huevos: Leaf,
  miel: Flower2,
  queso: Sprout,
  'vegetales-recao': Sprout,
}

export const WEEKEND_ICONS: Record<WeekendCollectionId, LucideIcon> = {
  cafe: Coffee,
  familia: Beef,
  sanjuan: ShoppingBag,
  almuerzo: Utensils,
  oeste: Compass,
}

export const BADGE_ICONS = {
  primer: Sprout,
  catador: Coffee,
  explorador: Beef,
  amigo: Heart,
  leyenda: Award,
} as const

export function Icon({
  icon: Glyph,
  size = 16,
  strokeWidth = 1.5,
}: {
  icon: LucideIcon
  size?: number
  strokeWidth?: number
}) {
  return <Glyph size={size} strokeWidth={strokeWidth} aria-hidden="true" />
}

export { Heart, Moon, Navigation, PanelLeftClose, PanelLeftOpen, Route, SlidersHorizontal, Sun }
