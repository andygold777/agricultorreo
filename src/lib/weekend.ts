import type { Farm } from '../types'
import { fold } from './text'

export type WeekendCollectionId = 'cafe' | 'familia' | 'almuerzo' | 'neverita'

export interface WeekendCollection {
  id: WeekendCollectionId
  emoji: string
  farms: Farm[]
}

function hay(farm: Farm): string {
  return fold([farm.name, farm.description, farm.whatToDo, farm.whatToBuy, farm.specialties.join(' ')].join(' '))
}

function take(farms: Farm[], limit = 8): Farm[] {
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
        specialties.includes('nino') ||
        (hay(farm).includes('familiar') &&
          (farm.activities.includes('farm-lunch') || farm.category === 'entretenimiento'))
      )
    })
    .sort((a, b) => {
      const score = (farm: Farm) =>
        (farm.activities.includes('pet-animals') ? 4 : 0) +
        (fold(farm.specialties.join(' ')).includes('animal') ? 2 : 0) +
        (fold(farm.specialties.join(' ')).includes('familiar') ? 1 : 0)
      return score(b) - score(a)
    })
  const lunch = farms.filter((farm) => farm.activities.includes('farm-lunch'))
  const cooler = farms.filter(
    (farm) => farm.activities.includes('farm-stand') || farm.category === 'comprar' || farm.category === 'ambos',
  )

  return [
    { id: 'cafe', emoji: '☕', farms: take(coffee) },
    { id: 'familia', emoji: '🐐', farms: take(family) },
    { id: 'almuerzo', emoji: '🍽️', farms: take(lunch) },
    { id: 'neverita', emoji: '🧺', farms: take(cooler) },
  ]
}
