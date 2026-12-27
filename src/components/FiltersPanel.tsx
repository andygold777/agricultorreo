import type {
  CategoryFilter,
  FarmTagId,
  HarvestId,
  RadiusFilter,
  RegionFilter,
  SizeFilter,
  SortMode,
  UserOrigin,
} from '../types'
import type { SeasonItemId } from '../lib/season'
import { useI18n } from '../lib/i18n'
import { SeasonBanner } from './SeasonBanner'

interface FiltersPanelProps {
  category: CategoryFilter
  region: RegionFilter
  size: SizeFilter
  tag: FarmTagId | null
  harvest: HarvestId | null
  nearSanJuan: boolean
  origin: UserOrigin | null
  radius: RadiusFilter
  sort: SortMode
  favoritesOnly: boolean
  favoriteCount: number
  seasonFilter: SeasonItemId | 'all' | null
  bestWeatherOnly: boolean
  openNowOnly: boolean
  overnightOnly: boolean
  onCategory: (value: CategoryFilter) => void
  onRegion: (value: RegionFilter) => void
  onSize: (value: SizeFilter) => void
  onTag: (value: FarmTagId | null) => void
  onHarvest: (value: HarvestId | null) => void
  onNearSanJuan: (value: boolean) => void
  onRadius: (value: RadiusFilter) => void
  onSort: (value: SortMode) => void
  onFavoritesOnly: (value: boolean) => void
  onSeason: (value: SeasonItemId | 'all' | null) => void
  onBestWeather: (value: boolean) => void
  onOpenNow: (value: boolean) => void
  onOvernightOnly: (value: boolean) => void
  onBuildFavoritesRoute: () => void
  onClose: () => void
}

const REGIONS: RegionFilter[] = ['toda', 'Metro', 'Norte', 'Este', 'Centro', 'Sur', 'Oeste']

export function FiltersPanel({
  category,
  region,
  size,
  tag,
  harvest,
  nearSanJuan,
  origin,
  radius,
  sort,
  favoritesOnly,
  favoriteCount,
  seasonFilter,
  bestWeatherOnly,
  openNowOnly,
  overnightOnly,
  onCategory,
  onRegion,
  onSize,
  onTag,
  onHarvest,
  onNearSanJuan,
  onRadius,
  onSort,
  onFavoritesOnly,
  onSeason,
  onBestWeather,
  onOpenNow,
  onOvernightOnly,
  onBuildFavoritesRoute,
  onClose,
}: FiltersPanelProps) {
  const { t } = useI18n()

  return (
    <div className="filters-popover" role="dialog" aria-label={t.filters}>
      <div className="detail-head">
        <h2>{t.filters}</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label={t.close}>
          ×
        </button>
      </div>

      <div className="pill-group">
        <p className="pill-label">{t.inSeason}</p>
        <SeasonBanner compact active={seasonFilter} onPick={onSeason} />
      </div>

      <div className="pills">
        <button
          type="button"
          className={`pill${bestWeatherOnly ? ' is-on' : ''}`}
          onClick={() => onBestWeather(!bestWeatherOnly)}
        >
          {t.bestWeather}
        </button>
        <button
          type="button"
          className={`pill${openNowOnly ? ' is-on' : ''}`}
          onClick={() => onOpenNow(!openNowOnly)}
        >
          {t.openNow}
        </button>
        <button
          type="button"
          className={`pill${overnightOnly ? ' is-on' : ''}`}
          onClick={() => onOvernightOnly(!overnightOnly)}
        >
          {t.stayOvernight}
        </button>
        <button
          type="button"
          className={`pill${size === 'pequena' ? ' is-on' : ''}`}
          onClick={() => onSize(size === 'pequena' ? 'todas' : 'pequena')}
        >
          {t.smallFarmsOnly}
        </button>
      </div>

      <div className="pill-group">
        <p className="pill-label">{t.type}</p>
        <div className="pills">
          {(
            [
              ['todas', t.all],
              ['comprar', t.buy],
              ['entretenimiento', t.fun],
              ['ambos', t.both],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${category === id ? ' is-on' : ''}`}
              onClick={() => onCategory(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pill-group">
        <p className="pill-label">{t.region}</p>
        <div className="pills">
          {REGIONS.map((id) => (
            <button
              key={id}
              type="button"
              className={`pill${region === id ? ' is-on' : ''}`}
              onClick={() => onRegion(id)}
            >
              {id === 'toda' ? t.allIsland : id}
            </button>
          ))}
        </div>
      </div>

      <div className="pill-group">
        <p className="pill-label">{t.size}</p>
        <div className="pills">
          {(
            [
              ['todas', t.all],
              ['pequena', t.small],
              ['mediana', t.medium],
              ['grande', t.large],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${size === id ? ' is-on' : ''}`}
              onClick={() => onSize(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pill-group">
        <p className="pill-label">{t.moreHarvests}</p>
        <div className="pills">
          {(
            [
              ['pana', t.pana],
              ['frutas-tropicales', t.fruits],
              ['vegetales-organicos', t.vegetables],
              ['huevos-lacteos', t.eggs],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`pill${harvest === id ? ' is-on' : ''}`}
              onClick={() => onHarvest(harvest === id ? null : id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="pills">
        <button
          type="button"
          className={`pill${tag === 'organico' ? ' is-on' : ''}`}
          onClick={() => onTag(tag === 'organico' ? null : 'organico')}
        >
          {t.organic}
        </button>
        <button
          type="button"
          className={`pill${tag === 'hidroponico' ? ' is-on' : ''}`}
          onClick={() => onTag(tag === 'hidroponico' ? null : 'hidroponico')}
        >
          {t.hydro}
        </button>
        <button
          type="button"
          className={`pill${tag === 'ninos' ? ' is-on' : ''}`}
          onClick={() => onTag(tag === 'ninos' ? null : 'ninos')}
        >
          {t.kids}
        </button>
        <button
          type="button"
          className={`pill${nearSanJuan ? ' is-on' : ''}`}
          onClick={() => onNearSanJuan(!nearSanJuan)}
        >
          {t.nearSanJuan}
        </button>
        <button
          type="button"
          className={`pill${favoritesOnly ? ' is-on' : ''}`}
          onClick={() => onFavoritesOnly(!favoritesOnly)}
        >
          {t.favorites} ({favoriteCount})
        </button>
      </div>

      {origin && (
        <div className="origin-panel">
          <p>{t.fromOrigin(origin.label)}</p>
          <div className="pills">
            <button type="button" className={`pill${radius === 15 ? ' is-on' : ''}`} onClick={() => onRadius(15)}>
              {t.miles15}
            </button>
            <button type="button" className={`pill${radius === 30 ? ' is-on' : ''}`} onClick={() => onRadius(30)}>
              {t.miles30}
            </button>
            <button
              type="button"
              className={`pill${radius === 'toda' ? ' is-on' : ''}`}
              onClick={() => onRadius('toda')}
            >
              {t.allIsland}
            </button>
            <button type="button" className={`pill${sort === 'cerca' ? ' is-on' : ''}`} onClick={() => onSort('cerca')}>
              {t.nearest}
            </button>
            <button type="button" className={`pill${sort === 'isla' ? ' is-on' : ''}`} onClick={() => onSort('isla')}>
              {t.islandOrder}
            </button>
          </div>
        </div>
      )}

      {favoritesOnly && favoriteCount > 0 && (
        <button type="button" className="btn btn-route btn-block" onClick={onBuildFavoritesRoute}>
          {t.favoritesRoute}
        </button>
      )}
    </div>
  )
}
