import type { Farm } from '../types'
import { driveMinutesFromSanJuan } from './geo'
import { farmSellsWeeklyStaples } from './staples'
import { fold } from './text'

export type WeekendCollectionId = 'cafe' | 'familia' | 'sanjuan' | 'almuerzo' | 'oeste'

export const PLAN_SLUGS: Record<WeekendCollectionId, string> = {
  cafe: 'ruta-cafe-cordillera',
  familia: 'domingo-ninos-animales',
  sanjuan: 'compra-fresca-san-juan',
  almuerzo: 'escapada-almuerzo-finca',
  oeste: 'sabores-oeste-montana',
}

export interface WeekendCollection {
  id: WeekendCollectionId
  slug: string
  farms: Farm[]
}

function hay(farm: Farm): string {
  return fold([farm.name, farm.description, farm.whatToDo, farm.whatToBuy, farm.specialties.join(' ')].join(' '))
}

function take(farms: Farm[], limit = 6): Farm[] {
  return farms.slice(0, limit)
}

export function weekendCollections(farms: Farm[]): WeekendCollection[] {
  const coffee = farms.filter((farm) => {
    const specialties = fold(farm.specialties.join(' '))
    const name = fold(farm.name)
    return specialties.includes('cafe') || name.includes('cafe') || hay(farm).includes('cafetal')
  })
  const family = farms
    .filter((farm) => {
      const specialties = fold(farm.specialties.join(' '))
      const name = fold(farm.name)
      const coffeeFarm = specialties.includes('cafe') || name.includes('cafe')
      if (coffeeFarm) return false
      return (
        farm.activities.includes('pet-animals') ||
        specialties.includes('familiar') ||
        specialties.includes('animal') ||
        specialties.includes('nino')
      )
    })
    .sort((a, b) => {
      const score = (farm: Farm) =>
        (farm.activities.includes('pet-animals') ? 4 : 0) +
        (fold(farm.specialties.join(' ')).includes('animal') ? 2 : 0)
      return score(b) - score(a)
    })
  const sanJuan = farms
    .filter((farm) => farmSellsWeeklyStaples(farm) && driveMinutesFromSanJuan(farm) <= 120)
    .sort((a, b) => driveMinutesFromSanJuan(a) - driveMinutesFromSanJuan(b))
  const lunch = farms.filter((farm) => farm.activities.includes('farm-lunch'))
  const west = farms.filter((farm) => {
    if (farm.region !== 'Oeste' && farm.region !== 'Centro') return false
    const text = hay(farm)
    return text.includes('cafe') || text.includes('cacao') || farm.activities.includes('farm-lunch') || farmSellsWeeklyStaples(farm)
  })

  const collections: WeekendCollection[] = [
    { id: 'cafe', slug: PLAN_SLUGS.cafe, farms: take(coffee) },
    { id: 'familia', slug: PLAN_SLUGS.familia, farms: take(family) },
    { id: 'sanjuan', slug: PLAN_SLUGS.sanjuan, farms: take(sanJuan, 5) },
    { id: 'almuerzo', slug: PLAN_SLUGS.almuerzo, farms: take(lunch) },
    { id: 'oeste', slug: PLAN_SLUGS.oeste, farms: take(west) },
  ]
  return collections.filter((collection) => collection.farms.length > 0)
}

export function collectionBySlug(farms: Farm[], slug: string): WeekendCollection | undefined {
  return weekendCollections(farms).find((collection) => collection.slug === slug)
}
