import type { Farm, Lang } from '../types'

function craftLine(farm: Farm): string {
  const specialties = farm.specialties.filter(Boolean).slice(0, 2)
  if (specialties.length > 0) return specialties.join(', ')
  if (farm.whatToBuy.trim()) return farm.whatToBuy.split(/,| y /)[0]?.trim() || farm.whatToBuy.trim()
  return farm.whatToDo.trim()
}

function sizePhrase(farm: Farm, lang: Lang): string {
  if (farm.farmSize === 'pequena') {
    return lang === 'en' ? 'a small family farm' : 'una finca pequeña y familiar'
  }
  if (farm.farmSize === 'grande') {
    return lang === 'en' ? 'a larger working farm' : 'una finca grande en plena producción'
  }
  return lang === 'en' ? 'a working farm' : 'una finca en producción'
}

export function farmStory(farm: Farm, lang: Lang): string {
  const craft = craftLine(farm)
  if (lang === 'en') {
    return `${farm.name} farms in ${farm.municipality}, in the ${farm.region} region, with ${craft}. Supporting ${sizePhrase(farm, lang)} keeps the purchase direct, with no middlemen.`
  }
  return `${farm.name} trabaja en ${farm.municipality}, región ${farm.region}, con ${craft}. Apoyar ${sizePhrase(farm, lang)} mantiene la compra directa, sin intermediarios.`
}
