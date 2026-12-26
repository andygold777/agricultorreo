import type { LucideIcon } from 'lucide-react'
import {
  Award,
  Beef,
  Calendar,
  Coffee,
  Compass,
  Flower2,
  Footprints,
  Heart,
  Leaf,
  MapPin,
  Navigation,
  PanelLeftClose,
  PanelLeftOpen,
  Radio,
  Route,
  ShoppingBag,
  SlidersHorizontal,
  Sprout,
  Sun,
  Moon,
  Utensils,
  Wheat,
} from 'lucide-react'
import type { ConsumerChip } from '../types'
import type { FarmPinKind } from '../lib/farmPins'
import type { SeasonItemId } from '../lib/season'
import type { WeekendCollectionId } from '../lib/weekend'
import type { AppMode } from '../types'

export const MODE_ICONS: Record<AppMode, LucideIcon> = {
  explorar: Compass,
  finde: Sun,
  planner: Calendar,
  pueblos: MapPin,
  vivo: Radio,
}

export const CONSUMER_ICONS: Record<ConsumerChip, LucideIcon> = {
  todo: Compass,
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
  'cafe-altura': Coffee,
  gandules: Leaf,
  citricos: Sun,
  calabaza: Wheat,
  parcha: Flower2,
  recao: Sprout,
}

export const WEEKEND_ICONS: Record<WeekendCollectionId, LucideIcon> = {
  cafe: Coffee,
  familia: Beef,
  almuerzo: Utensils,
  neverita: ShoppingBag,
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
}: {
  icon: LucideIcon
  size?: number
}) {
  return <Glyph size={size} strokeWidth={1.5} aria-hidden="true" />
}

export { Heart, Moon, Navigation, PanelLeftClose, PanelLeftOpen, Route, SlidersHorizontal, Sun }
