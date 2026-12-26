import type { Farm } from '../types'
import { fold } from './text'

export type PhotoTheme =
  | 'cafe'
  | 'cacao'
  | 'dairy'
  | 'honey'
  | 'pineapple'
  | 'fruit'
  | 'animals'
  | 'table'
  | 'flowers'
  | 'greens'
  | 'market'
  | 'mountain'
  | 'farm'

export interface FarmPhotoInfo {
  src: string
  emoji: string
  theme: PhotoTheme
  photoId: string
}

interface PhotoAsset {
  id: string
  emoji: string
}

const CAFE_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1775434657007-549ae5d21bd4', emoji: '☕' },
  { id: 'photo-1762686852371-763b689910b2', emoji: '☕' },
  { id: 'photo-1635097087993-1dbe24dbc2f9', emoji: '☕' },
  { id: 'photo-1534961313562-759034ed04a4', emoji: '☕' },
  { id: 'photo-1586095516671-d085ff58cdd4', emoji: '☕' },
  { id: 'photo-1515694590185-73647ba02c10', emoji: '☕' },
  { id: 'photo-1670758611084-e216510c5433', emoji: '☕' },
]

const CACAO_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1743252878695-367d69dc87a8', emoji: '🍫' },
  { id: 'photo-1649616550039-5921f1a5f3c8', emoji: '🍫' },
  { id: 'photo-1665597681049-39532eed2661', emoji: '🍫' },
  { id: 'photo-1666160526419-123132f19682', emoji: '🍫' },
  { id: 'photo-1573710661345-610f790e1218', emoji: '🍫' },
]

const DAIRY_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1546445317-29f4545e9d53', emoji: '🐄' },
  { id: 'photo-1527153857715-3908f2bae5e8', emoji: '🐄' },
  { id: 'photo-1570042225831-d98fa7577f1e', emoji: '🐄' },
  { id: 'photo-1500595046743-cd271d694d30', emoji: '🐄' },
  { id: 'photo-1524024973431-2ad916746881', emoji: '🐐' },
  { id: 'photo-1486297678162-eb2a19b0a32d', emoji: '🧀' },
]

const HONEY_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1558642452-9d2a7deb7f62', emoji: '🍯' },
  { id: 'photo-1587049352851-8d4e89133924', emoji: '🍯' },
  { id: 'photo-1471943311424-646960669fbc', emoji: '🍯' },
  { id: 'photo-1473973266408-ed4e27abdd47', emoji: '🐝' },
]

const PINEAPPLE_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1723571495638-7f3fb5c18ee1', emoji: '🍍' },
  { id: 'photo-1765052293637-1dced17e0095', emoji: '🍍' },
  { id: 'photo-1665202362628-ddfe769fe792', emoji: '🍍' },
  { id: 'photo-1665202414811-7b669754f455', emoji: '🍍' },
]

const FRUIT_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1601493700631-2b16ec4b4716', emoji: '🥭' },
  { id: 'photo-1610832958506-aa56368176cf', emoji: '🍊' },
  { id: 'photo-1619566636858-adf3ef46400b', emoji: '🍊' },
  { id: 'photo-1653481006616-aab561a77a3b', emoji: '🍌' },
  { id: 'photo-1678998645884-2cbaa501be04', emoji: '🍌' },
  { id: 'photo-1620036924477-c3d6e9ce36fc', emoji: '🍌' },
  { id: 'photo-1744565172191-7d880276a6c5', emoji: '🥭' },
  { id: 'photo-1464965911861-746a04b4bca6', emoji: '🍓' },
]

const ANIMAL_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1524024973431-2ad916746881', emoji: '🐐' },
  { id: 'photo-1560819400-434c188f63ef', emoji: '🐐' },
  { id: 'photo-1548550023-2bdb3c5beed7', emoji: '🐔' },
  { id: 'photo-1553284965-83fd3e82fa5a', emoji: '🐴' },
  { id: 'photo-1500595046743-cd271d694d30', emoji: '🐄' },
  { id: 'photo-1570042225831-d98fa7577f1e', emoji: '🐄' },
  { id: 'photo-1546445317-29f4545e9d53', emoji: '🐄' },
  { id: 'photo-1527153857715-3908f2bae5e8', emoji: '🐄' },
  { id: 'photo-1484557985045-edf25e08da73', emoji: '🐑' },
]

const TABLE_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1672984174312-bd153327150c', emoji: '🍽️' },
  { id: 'photo-1738034950582-271276c5af7d', emoji: '🍽️' },
  { id: 'photo-1512621776951-a57141f2eefd', emoji: '🥗' },
  { id: 'photo-1505253716362-afaea1d3d1af', emoji: '🥗' },
]

const FLOWER_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1598902108854-10e335adac99', emoji: '🌺' },
  { id: 'photo-1470058869958-2a77ade41c02', emoji: '🌿' },
  { id: 'photo-1649691729821-95bf3d51c1ed', emoji: '🌺' },
  { id: 'photo-1596235873410-ba616793d6a2', emoji: '🌺' },
  { id: 'photo-1508128655192-0270cf7f0a11', emoji: '🌺' },
  { id: 'photo-1764236251903-be8b74bc3053', emoji: '🌺' },
  { id: 'photo-1455659817273-f96807779a8a', emoji: '🌻' },
  { id: 'photo-1597848212624-a19eb35e2651', emoji: '🌻' },
]

const GREENS_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1591857177580-dc82b9ac4e1e', emoji: '🥬' },
  { id: 'photo-1776757845687-48999270eadc', emoji: '🌱' },
  { id: 'photo-1516253593875-bd7ba052fbc5', emoji: '🌱' },
  { id: 'photo-1464226184884-fa280b87c399', emoji: '🥬' },
  { id: 'photo-1576045057995-568f588f82fb', emoji: '🥬' },
  { id: 'photo-1592924357228-91a4daadcfea', emoji: '🍅' },
  { id: 'photo-1461354464878-ad92f492a5a0', emoji: '🍅' },
  { id: 'photo-1566385101042-1a0aa0c1268c', emoji: '🥕' },
  { id: 'photo-1518843875459-f738682238a6', emoji: '🥕' },
  { id: 'photo-1597362925123-77861d3fbac7', emoji: '🥬' },
  { id: 'photo-1471193945509-9ad0617afabf', emoji: '🥕' },
  { id: 'photo-1530836369250-ef72a3f5cda8', emoji: '🌱' },
  { id: 'photo-1523348837708-15d4a09cfac2', emoji: '🌱' },
  { id: 'photo-1625246333195-78d9c38ad449', emoji: '🌱' },
  { id: 'photo-1610348725531-843dff563e2c', emoji: '🧺' },
]

const MARKET_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1488459716781-31db52582fe9', emoji: '🧺' },
  { id: 'photo-1566385101042-1a0aa0c1268c', emoji: '🧺' },
  { id: 'photo-1464226184884-fa280b87c399', emoji: '🧺' },
  { id: 'photo-1518843875459-f738682238a6', emoji: '🧺' },
  { id: 'photo-1610348725531-843dff563e2c', emoji: '🧺' },
]

const MOUNTAIN_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1470071459604-3b5ec3a7fe05', emoji: '⛰️' },
  { id: 'photo-1472214103451-9374bd1c798e', emoji: '🌄' },
  { id: 'photo-1500382017468-9049fed747ef', emoji: '🌄' },
]

const FARM_PHOTOS: PhotoAsset[] = [
  { id: 'photo-1560493676-04071c5f467b', emoji: '🌱' },
  { id: 'photo-1500382017468-9049fed747ef', emoji: '🌾' },
  { id: 'photo-1574943320219-553eb213f72d', emoji: '🚜' },
  { id: 'photo-1523741543316-beb7fc7023d8', emoji: '🌾' },
  { id: 'photo-1500937386664-56d1dfef3854', emoji: '🌾' },
  { id: 'photo-1495107334309-fcf20504a5ab', emoji: '🌱' },
  { id: 'photo-1470071459604-3b5ec3a7fe05', emoji: '🌄' },
  { id: 'photo-1591857177580-dc82b9ac4e1e', emoji: '🌱' },
]

const THEME_POOLS: Record<PhotoTheme, PhotoAsset[]> = {
  cafe: CAFE_PHOTOS,
  cacao: CACAO_PHOTOS,
  dairy: DAIRY_PHOTOS,
  honey: HONEY_PHOTOS,
  pineapple: PINEAPPLE_PHOTOS,
  fruit: FRUIT_PHOTOS,
  animals: ANIMAL_PHOTOS,
  table: TABLE_PHOTOS,
  flowers: FLOWER_PHOTOS,
  greens: GREENS_PHOTOS,
  market: MARKET_PHOTOS,
  mountain: MOUNTAIN_PHOTOS,
  farm: FARM_PHOTOS,
}

const THEME_EMOJI: Record<PhotoTheme, string> = {
  cafe: '☕',
  cacao: '🍫',
  dairy: '🧀',
  honey: '🍯',
  pineapple: '🍍',
  fruit: '🥭',
  animals: '🐐',
  table: '🍽️',
  flowers: '🌸',
  greens: '🥬',
  market: '🧺',
  mountain: '⛰️',
  farm: '🌱',
}

export const COFFEE_PHOTO_IDS = CAFE_PHOTOS.map((photo) => photo.id)

export const BANNED_PHOTO_IDS = [
  'photo-1514432324607-a09d9b4aefdd',
  'photo-1495474472287-4d71bcdd2085',
  'photo-1442512595331-e89e73853f31',
  'photo-1498804103079-a6351b050096',
  'photo-1501339847302-ac426a4a7cbb',
  'photo-1509042239860-f550ce710b93',
  'photo-1497935586351-b67a49e012bf',
  'photo-1459755486867-b55449bb39ff',
  'photo-1507133750040-4a8f57021571',
  'photo-1611854779393-1b2da9d400fe',
  'photo-1504630083234-14187a9d0f5',
  'photo-1504630083234-14187a9df0f5',
  'photo-1550583724-b2692b85b150',
  'photo-1511537190424-bbbab87ac5eb',
  'photo-1447933601403-0c6688de566e',
  'photo-1442550528053-c431ecb55509',
  'photo-1587734195503-904fca47e0e9',
  'photo-1524350876685-274059332603',
  'photo-1511920170033-f8396924c348',
  'photo-1519996529931-28324d5a630e',
  'photo-1610450949065-1f2841536c88',
  'photo-1463936575829-25148e1db1b8',
]

function identityText(farm: Farm): string {
  return fold([farm.name, farm.specialties.join(' ')].join(' '))
}

function specialtyText(farm: Farm): string {
  return fold(farm.specialties.join(' '))
}

function hashId(id: string): number {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

export function isCoffeeFarm(farm: Farm): boolean {
  return /\b(cafe|coffee|cafetal)\b/.test(identityText(farm))
}

function isProduceFarm(specialties: string): boolean {
  return (
    specialties.includes('vegetal') ||
    specialties.includes('hidropon') ||
    specialties.includes('lechuga') ||
    specialties.includes('organico') ||
    specialties.includes('vianda') ||
    specialties.includes('huerto') ||
    specialties.includes('especias') ||
    specialties.includes('culantro') ||
    specialties.includes('tomate')
  )
}

function isFruitFarm(specialties: string): boolean {
  return (
    specialties.includes('fruta') ||
    specialties.includes('mango') ||
    specialties.includes('aguacate') ||
    specialties.includes('papaya') ||
    specialties.includes('guineo') ||
    specialties.includes('platano') ||
    specialties.includes('china')
  )
}

function isDairyFarm(specialties: string): boolean {
  return (
    specialties.includes('queso') ||
    specialties.includes('yogurt') ||
    specialties.includes('vaquer') ||
    specialties.includes('lacteo') ||
    specialties.includes('leche')
  )
}

function isAnimalFarm(farm: Farm, specialties: string): boolean {
  return (
    farm.activities.includes('pet-animals') ||
    specialties.includes('animal') ||
    specialties.includes('familiar') ||
    specialties.includes('nino') ||
    specialties.includes('caballo')
  )
}

function isTableFarm(farm: Farm, specialties: string): boolean {
  return (
    farm.activities.includes('farm-lunch') ||
    specialties.includes('farm-to-table') ||
    specialties.includes('gastronom') ||
    specialties.includes('brunch')
  )
}

export function farmPhotoTheme(farm: Farm): PhotoTheme {
  const specialties = specialtyText(farm)
  if (isCoffeeFarm(farm)) return 'cafe'
  if (specialties.includes('cacao') || specialties.includes('chocolate')) return 'cacao'
  if (specialties.includes('miel') || specialties.includes('abeja')) return 'honey'
  if (/\bpina\b/.test(specialties) || /\bpina\b/.test(fold(farm.name))) return 'pineapple'
  if (
    specialties.includes('ornamental') ||
    specialties.includes('flores') ||
    specialties.includes('girasol') ||
    fold(farm.name).includes('girasol')
  ) {
    return 'flowers'
  }

  const produce = isProduceFarm(specialties)
  const fruit = isFruitFarm(specialties)
  const dairy = isDairyFarm(specialties)
  const animals = isAnimalFarm(farm, specialties)
  const table = isTableFarm(farm, specialties)

  if (produce && (specialties.includes('vegetal') || specialties.includes('organico') || specialties.includes('hidropon'))) {
    return 'greens'
  }
  if (table && !animals) return 'table'
  if (dairy && !animals) return 'dairy'
  if (animals) return 'animals'
  if (dairy) return 'dairy'
  if (produce) return 'greens'
  if (fruit) return 'fruit'
  if (table) return 'table'
  if (farm.category === 'comprar' || farm.activities.includes('farm-stand')) return 'market'
  if (farm.region === 'Centro' || identityText(farm).includes('montana')) return 'mountain'
  return 'farm'
}

function photoUrl(id: string): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=72`
}

function poolFor(theme: PhotoTheme): PhotoAsset[] {
  const pool = THEME_POOLS[theme]
  return pool.length > 0 ? pool : FARM_PHOTOS
}

function toInfo(photo: PhotoAsset, theme: PhotoTheme): FarmPhotoInfo {
  return {
    theme,
    emoji: photo.emoji || THEME_EMOJI[theme],
    photoId: photo.id,
    src: photoUrl(photo.id),
  }
}

function verifiedFarmPhoto(farm: Farm): FarmPhotoInfo | null {
  const candidate =
    (farm as Farm & { photoUrl?: string; image?: string; photo?: string }).photoUrl ??
    (farm as Farm & { image?: string }).image ??
    (farm as Farm & { photo?: string }).photo
  if (!candidate || !/^https?:\/\//.test(candidate)) return null
  if (BANNED_PHOTO_IDS.some((id) => candidate.includes(id))) return null
  if (!isCoffeeFarm(farm) && COFFEE_PHOTO_IDS.some((id) => candidate.includes(id))) return null
  return {
    theme: farmPhotoTheme(farm),
    emoji: THEME_EMOJI[farmPhotoTheme(farm)],
    photoId: candidate,
    src: candidate,
  }
}

export function farmPhoto(farm: Farm): FarmPhotoInfo {
  const verified = verifiedFarmPhoto(farm)
  if (verified) return verified
  const theme = farmPhotoTheme(farm)
  const pool = poolFor(theme)
  const photo = pool[hashId(farm.id) % pool.length]
  return toInfo(photo, theme)
}

export function assignFarmPhotos(farms: Farm[]): Map<string, FarmPhotoInfo> {
  const assigned = new Map<string, FarmPhotoInfo>()
  const usage = new Map<string, number>()
  let previousSrc = ''

  for (const farm of farms) {
    const verified = verifiedFarmPhoto(farm)
    if (verified && verified.src !== previousSrc) {
      assigned.set(farm.id, verified)
      usage.set(verified.src, (usage.get(verified.src) ?? 0) + 1)
      previousSrc = verified.src
      continue
    }

    const theme = farmPhotoTheme(farm)
    const pool = poolFor(theme)
    const start = hashId(farm.id) % pool.length
    let chosen: PhotoAsset | null = null
    let bestScore = Number.POSITIVE_INFINITY

    for (let index = 0; index < pool.length; index += 1) {
      const photo = pool[(start + index) % pool.length]
      const src = photoUrl(photo.id)
      if (src === previousSrc) continue
      const score = usage.get(src) ?? 0
      if (score < bestScore) {
        chosen = photo
        bestScore = score
        if (score === 0) break
      }
    }

    if (!chosen) chosen = pool.find((photo) => photoUrl(photo.id) !== previousSrc) ?? pool[start] ?? FARM_PHOTOS[0]

    const info = toInfo(chosen, theme)
    assigned.set(farm.id, info)
    usage.set(info.src, (usage.get(info.src) ?? 0) + 1)
    previousSrc = info.src
  }

  return assigned
}

export function photoForFarm(farm: Farm, assigned?: Map<string, FarmPhotoInfo> | null): FarmPhotoInfo {
  return assigned?.get(farm.id) ?? farmPhoto(farm)
}

export function isCoffeePhotoSrc(src: string): boolean {
  return COFFEE_PHOTO_IDS.some((id) => src.includes(id)) || BANNED_PHOTO_IDS.some((id) => src.includes(id))
}

export const PHOTO_LIBRARY_SIZE = Object.values(THEME_POOLS).reduce((sum, pool) => sum + pool.length, 0)
