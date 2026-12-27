import { useEffect, useMemo, useState } from 'react'
import { AddFarmModal } from './components/AddFarmModal'
import { CommunityHub } from './components/CommunityHub'
import { ExperienceBar } from './components/ExperienceBar'
import { FarmCard } from './components/FarmCard'
import { FarmDetail } from './components/FarmDetail'
import { FarmMap } from './components/FarmMap'
import { MarketCard } from './components/MarketCard'
import { MarketDetail } from './components/MarketDetail'
import { PescaderiaCard } from './components/PescaderiaCard'
import { PescaderiaDetail } from './components/PescaderiaDetail'
import { PlaceSearch } from './components/PlaceSearch'
import { SurplusStrip } from './components/SurplusStrip'
import { FarmerPortal } from './components/FarmerPortal'
import { FiltersPanel } from './components/FiltersPanel'
import { LocationModal } from './components/LocationModal'
import { PlanHub } from './components/PlanHub'
import { ReportModal } from './components/ReportModal'
import {
  BASE_FARMS,
  createCustomFarm,
  filterFarms,
  townOptions,
  type TownOption,
} from './lib/farms'
import {
  FARMERS_MARKETS,
  isMarketRouteStop,
  marketAsRouteStop,
  marketById,
  marketRouteId,
  parseMarketRouteId,
} from './data/markets'
import {
  PESCADERIA_LIST,
  isPescaderiaRouteStop,
  parsePescaderiaRouteId,
  pescaderiaAsRouteStop,
  pescaderiaById,
  pescaderiaRouteId,
} from './data/pescaderias'
import {
  focusDistanceLabel,
  marketMatchesQuery,
  parseExploreQuery,
  pescaderiaMatchesQuery,
  queryMentionsPescaderia,
  rankByFocus,
  type CatalogSuggestion,
  type LocationFocus,
} from './lib/placeSearch'
import {
  analyzeProduceQuery,
  compareProduceMatches,
  matchFarmProduce,
  matchMarketProduce,
  produceLabel,
  produceSearchPhrase,
  queryHasProduce,
  type ProduceId,
} from './lib/produceSearch'
import { farmHasSurplus, farmSurplus } from './lib/surplus'
import { fetchLiveSignalsFile, trustForPlace } from './lib/liveSignals'
import { livePulsePlaceIds, mergePulses, saveLocalPulse } from './lib/pulses'
import {
  driveMinutesForMiles,
  formatMiles,
  optimizeRoute,
  routeDistanceMiles,
} from './lib/geo'
import { routeSummary } from './lib/smartRoutes'
import { assignFarmPhotos } from './lib/farmPhotos'
import { farmMatchesSeason, type SeasonItemId } from './lib/season'
import { useI18n } from './lib/i18n'
import { useTheme } from './lib/theme'
import { parsePlanParam, parseRouteParam, sharePlanUrl, shareRouteUrl } from './lib/maps'
import { collectionBySlug } from './lib/weekend'
import { bumpRouteLog } from './lib/impact'
import { shareOrCopy } from './lib/share'
import { SeasonBanner } from './components/SeasonBanner'
import {
  fetchCommunityEvents,
  fetchCommunityFarms,
  fetchCommunityStats,
  fetchFarmerUpdates,
  fetchHarvestUpdates,
  fetchLiveStatus,
  fetchPulseFarmIds,
  pingApi,
  postCommunityEvent,
  postCommunityFarm,
  postFarmCheckin,
  postFarmerUpdate,
  postHarvestUpdate,
  postPulse,
} from './lib/api'
import {
  latestFarmerUpdate,
  mergeFarmerUpdates,
  saveLocalFarmerUpdate,
} from './lib/farmerUpdates'
import { farmWeatherScore, fetchZoneWeather, type ZoneWeather } from './lib/microclimate'
import { farmOpenStatus } from './utils/openStatus'
import { loadLocalEvents, saveLocalEvents } from './lib/events'
import {
  loadLocalHarvestUpdates,
  saveLocalHarvestUpdates,
} from './lib/harvestFeed'
import {
  createRouteStoryCard,
  downloadPassportStoryCard,
  loadCachedVisits,
  loadPassport,
  saveCachedVisits,
  savePassport,
  upsertCheckIn,
} from './lib/passport'
import { suggestedShoppingItems } from './lib/products'
import { fold } from './lib/text'
import { Icon, MODE_ICONS, Moon, PanelLeftClose, PanelLeftOpen, Sun } from './components/icons'
import { createCustomShoppingItem } from './lib/shopping'
import {
  loadCustomFarms,
  loadFavorites,
  loadShoppingList,
  saveCustomFarms,
  saveFavorites,
  saveReport,
  saveShoppingList,
} from './lib/storage'
import type { CheckInDraft } from './components/CheckInComposer'
import { loadLocalCheckIns, saveLocalCheckIn, SEED_CHECKINS } from './lib/communityCheckins'
import type {
  AppMode,
  CommunityCheckIn,
  CommunityPulse,
  CommunityTab,
  PlanTab,
  CategoryFilter,
  CommunityEvent,
  ConsumerChip,
  Farm,
  FarmerUpdate,
  FarmTagId,
  HarvestId,
  HarvestUpdate,
  LiveSignalsFile,
  NewFarmInput,
  PassportCheckIn,
  PulseTag,
  RadiusFilter,
  RegionFilter,
  ShoppingItem,
  SizeFilter,
  SortMode,
  UserOrigin,
} from './types'
import './App.css'
import './redesign.css'
import './atelier.css'

type MobileView = 'mapa' | 'lista'

function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const nextIndex = index + direction
  if (nextIndex < 0 || nextIndex >= items.length) return items
  const copy = [...items]
  const [item] = copy.splice(index, 1)
  copy.splice(nextIndex, 0, item)
  return copy
}

const MODES: AppMode[] = ['explorar', 'planear', 'comunidad']

export default function App() {
  const { lang, setLang, t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const [mode, setMode] = useState<AppMode>(() => {
    const search = window.location.search
    return parseRouteParam(search).length > 0 || Boolean(parsePlanParam(search)) ? 'planear' : 'explorar'
  })
  const [planTab, setPlanTab] = useState<PlanTab>('chinchorreo')
  const [communityTab, setCommunityTab] = useState<CommunityTab>('pueblos')
  const [openNowOnly, setOpenNowOnly] = useState(false)
  const [customFarms, setCustomFarms] = useState<Farm[]>(() => loadCustomFarms())
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites())
  const [checkIns, setCheckIns] = useState<PassportCheckIn[]>(() => loadPassport())
  const [visitCounts, setVisitCounts] = useState<Record<string, number>>(() => loadCachedVisits())
  const [harvestUpdates, setHarvestUpdates] = useState<HarvestUpdate[]>(() => loadLocalHarvestUpdates())
  const [farmerUpdates, setFarmerUpdates] = useState<FarmerUpdate[]>(() => mergeFarmerUpdates(null))
  const [pulseFarmIds, setPulseFarmIds] = useState<string[]>(() => SEED_CHECKINS.map((item) => item.farmId))
  const [pulses, setPulses] = useState<CommunityPulse[]>(() => mergePulses(null))
  const [liveSignals, setLiveSignals] = useState<LiveSignalsFile | null>(null)
  const [surplusStripOpen, setSurplusStripOpen] = useState(true)
  const [bestWeatherOnly, setBestWeatherOnly] = useState(false)
  const [zoneWeather, setZoneWeather] = useState<ZoneWeather[]>([])
  const [farmerPortalId, setFarmerPortalId] = useState<string | null>(
    () => new URLSearchParams(window.location.search).get('agricultor'),
  )
  const [events, setEvents] = useState<CommunityEvent[]>(() => loadLocalEvents())
  const [apiOnline, setApiOnline] = useState(false)
  const [communityVisits, setCommunityVisits] = useState(0)
  const [query, setQuery] = useState('')
  const [locationFocus, setLocationFocus] = useState<LocationFocus | null>(null)
  const [locationKeyword, setLocationKeyword] = useState('')
  const [mapFocus, setMapFocus] = useState<{ lat: number; lng: number; zoom: number; key: string } | null>(null)
  const [category, setCategory] = useState<CategoryFilter>('todas')
  const [region, setRegion] = useState<RegionFilter>('toda')
  const [size, setSize] = useState<SizeFilter>('todas')
  const [harvest, setHarvest] = useState<HarvestId | null>(null)
  const [tag, setTag] = useState<FarmTagId | null>(null)
  const [consumer, setConsumer] = useState<ConsumerChip>('todo')
  const [nearSanJuan, setNearSanJuan] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [checkedShoppingIds, setCheckedShoppingIds] = useState<string[]>(() =>
    loadShoppingList()
      .filter((item) => item.checked)
      .map((item) => item.id),
  )
  const [customShoppingItems, setCustomShoppingItems] = useState<ShoppingItem[]>(() =>
    loadShoppingList().filter((item) => item.custom),
  )
  const [origin, setOrigin] = useState<UserOrigin | null>(null)
  const [radius, setRadius] = useState<RadiusFilter>('toda')
  const [sort, setSort] = useState<SortMode>('isla')
  const [locating, setLocating] = useState(false)
  const [locationOpen, setLocationOpen] = useState(false)
  const [locationMessage, setLocationMessage] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [routeIds, setRouteIds] = useState<string[]>(() => {
    const search = window.location.search
    const sharedRoute = parseRouteParam(search)
    if (sharedRoute.length > 0) return sharedRoute
    const slug = parsePlanParam(search)
    if (!slug) return []
    return collectionBySlug(BASE_FARMS, slug)?.farms.map((farm) => farm.id) ?? []
  })
  const [activePlanSlug, setActivePlanSlug] = useState<string | null>(() =>
    parsePlanParam(window.location.search),
  )
  const [startFromCurrentLocation, setStartFromCurrentLocation] = useState(true)
  const [mobileView, setMobileView] = useState<MobileView>('mapa')
  const [detailReturnView, setDetailReturnView] = useState<MobileView>('mapa')
  const [addOpen, setAddOpen] = useState(false)
  const [addMunicipality, setAddMunicipality] = useState('')
  const [townFilter, setTownFilter] = useState<string | null>(null)
  const [seasonFilter, setSeasonFilter] = useState<SeasonItemId | 'all' | null>(null)
  const [railOpen, setRailOpen] = useState(true)
  const [pickingLocation, setPickingLocation] = useState(false)
  const [pendingPin, setPendingPin] = useState<{ lat: number; lng: number } | null>(
    null,
  )
  const [shareMessage, setShareMessage] = useState('')
  const [storyPreviewUrl, setStoryPreviewUrl] = useState('')
  const [optimizeNotice, setOptimizeNotice] = useState<
    { kind: 'saved'; miles: number; minutes: number } | { kind: 'already' } | null
  >(null)
  const [reportFarm, setReportFarm] = useState<Farm | null>(null)

  const allFarms = useMemo(() => [...BASE_FARMS, ...customFarms], [customFarms])
  const towns = useMemo(() => townOptions(allFarms), [allFarms])
  const farmTownCount = towns.length
  const filteredFarms = useMemo(() => {
    const matched = filterFarms(allFarms, {
      query: locationFocus ? locationKeyword : query,
      category,
      region,
      size,
      product: null,
      harvest,
      tag,
      experience: null,
      consumer,
      nearSanJuan,
      favoritesOnly,
      favoriteIds,
      origin,
      radius,
      sort,
    })
    const byTown = townFilter
      ? matched.filter((farm) => fold(farm.municipality) === fold(townFilter))
      : matched
    const bySeason = !seasonFilter ? byTown : byTown.filter((farm) => farmMatchesSeason(farm, seasonFilter))
    const openFiltered = openNowOnly || bestWeatherOnly
      ? bySeason.filter((farm) => {
          const update = latestFarmerUpdate(farmerUpdates, farm.id)
          return farmOpenStatus(farm, new Date(), update?.liveStatus).kind !== 'closed'
        })
      : bySeason
    const surplusFiltered =
      consumer === 'excedente'
        ? openFiltered.filter((farm) =>
            farmHasSurplus(farm, latestFarmerUpdate(farmerUpdates, farm.id), liveSignals?.signalsByFarmId[farm.id]),
          )
        : consumer === 'mercados-hoy' || consumer === 'pescaderias'
          ? []
          : openFiltered
    const located = locationFocus ? rankByFocus(surplusFiltered, locationFocus) : surplusFiltered
    const produceText = locationFocus ? locationKeyword : query
    const rankedProduce =
      analyzeProduceQuery(produceText).concepts.length > 0
        ? [...located].sort((a, b) =>
            compareProduceMatches(matchFarmProduce(a, produceText), matchFarmProduce(b, produceText)),
          )
        : located
    if (!bestWeatherOnly) return rankedProduce
    const visitable = rankedProduce
    if (zoneWeather.length === 0) return visitable
    const scored = visitable
      .map((farm) => ({ farm, score: farmWeatherScore(farm, zoneWeather) }))
      .sort((a, b) => a.score - b.score)
    const cutoff = scored[Math.min(scored.length - 1, Math.max(4, Math.ceil(scored.length * 0.35)))]?.score ?? 99
    const weatherFarms = scored.filter((item) => item.score <= cutoff).map((item) => item.farm)
    const weatherLocated = locationFocus ? rankByFocus(weatherFarms, locationFocus) : weatherFarms
    if (analyzeProduceQuery(produceText).concepts.length === 0) return weatherLocated
    return [...weatherLocated].sort((a, b) =>
      compareProduceMatches(matchFarmProduce(a, produceText), matchFarmProduce(b, produceText)),
    )
  }, [
    allFarms,
    query,
    locationFocus,
    locationKeyword,
    category,
    region,
    size,
    harvest,
    tag,
    consumer,
    nearSanJuan,
    favoritesOnly,
    favoriteIds,
    origin,
    radius,
    sort,
    townFilter,
    seasonFilter,
    bestWeatherOnly,
    openNowOnly,
    farmerUpdates,
    zoneWeather,
    liveSignals,
    locationFocus,
    locationKeyword,
  ])
  const listPhotos = useMemo(() => assignFarmPhotos(filteredFarms), [filteredFarms])
  const catalogPhotos = useMemo(() => assignFarmPhotos(allFarms), [allFarms])
  const selectedFarm = allFarms.find((farm) => farm.id === selectedId) ?? null
  const selectedMarket = selectedId ? marketById(selectedId) ?? null : null
  const selectedPescaderia = selectedId ? pescaderiaById(selectedId) ?? null : null
  const routeFarms = useMemo(() => {
    return routeIds
      .map((id) => {
        const marketId = parseMarketRouteId(id)
        if (marketId) {
          const market = marketById(marketId)
          return market ? marketAsRouteStop(market) : null
        }
        const pescaderiaId = parsePescaderiaRouteId(id)
        if (pescaderiaId) {
          const item = pescaderiaById(pescaderiaId)
          return item ? pescaderiaAsRouteStop(item) : null
        }
        return allFarms.find((farm) => farm.id === id) ?? null
      })
      .filter((farm): farm is Farm => Boolean(farm))
  }, [allFarms, routeIds])
  const mapFarms = useMemo(() => {
    const visible = new Map(filteredFarms.map((farm) => [farm.id, farm]))
    for (const stop of routeFarms) visible.set(stop.id, stop)
    if (selectedId) {
      const farm = allFarms.find((item) => item.id === selectedId)
      if (farm) visible.set(farm.id, farm)
    }
    return [...visible.values()]
  }, [allFarms, filteredFarms, routeFarms, selectedId])
  const shoppingFarms = useMemo(
    () => routeFarms.filter((farm) => !isMarketRouteStop(farm.id) && !isPescaderiaRouteStop(farm.id)),
    [routeFarms],
  )
  const shoppingItems = useMemo(() => {
    const suggestions = suggestedShoppingItems(shoppingFarms).map((item) => ({
      ...item,
      checked: checkedShoppingIds.includes(item.id),
    }))
    return [...suggestions, ...customShoppingItems]
  }, [shoppingFarms, checkedShoppingIds, customShoppingItems])
  const produceSearchText = locationFocus ? locationKeyword : query
  const produceQuery = useMemo(() => analyzeProduceQuery(produceSearchText), [produceSearchText])
  const visibleMarkets = useMemo(() => {
    const keyword = locationFocus ? locationKeyword : query
    const matched = FARMERS_MARKETS.filter((market) => {
      if (region !== 'toda' && market.region !== region) return false
      if (townFilter && fold(market.municipality) !== fold(townFilter)) return false
      if (locationFocus && !keyword) return true
      return marketMatchesQuery(market, keyword || query)
    })
    const located = locationFocus ? rankByFocus(matched, locationFocus) : matched
    if (produceQuery.concepts.length === 0) return located
    return [...located].sort((a, b) =>
      compareProduceMatches(matchMarketProduce(a, produceSearchText), matchMarketProduce(b, produceSearchText)),
    )
  }, [locationFocus, locationKeyword, produceQuery.concepts.length, produceSearchText, query, region, townFilter])
  const visiblePescaderias = useMemo(() => {
    const keyword = locationFocus ? locationKeyword : query
    const matched = PESCADERIA_LIST.filter((item) => {
      if (region !== 'toda' && item.region !== region) return false
      if (townFilter && fold(item.municipality) !== fold(townFilter)) return false
      if (locationFocus) {
        if (!keyword) return true
        return pescaderiaMatchesQuery(item, keyword) || queryMentionsPescaderia(keyword)
      }
      if (!query.trim()) return consumer === 'pescaderias'
      return pescaderiaMatchesQuery(item, query)
    })
    return locationFocus ? rankByFocus(matched, locationFocus) : matched
  }, [consumer, locationFocus, locationKeyword, query, region, townFilter])
  const showMarketsOnMap =
    consumer === 'todo' ||
    consumer === 'compra-semana' ||
    consumer === 'mercados-hoy' ||
    Boolean(locationFocus) ||
    Boolean(query.trim())
  const showMarketsInList =
    consumer === 'todo' ||
    consumer === 'compra-semana' ||
    Boolean(query.trim()) ||
    Boolean(locationFocus)
  const showPescaderiasOnMap =
    consumer === 'pescaderias' ||
    Boolean(locationFocus) ||
    queryMentionsPescaderia(query) ||
    Boolean(selectedPescaderia) ||
    (Boolean(query.trim()) && visiblePescaderias.length > 0)
  const surplusFarms = useMemo(
    () =>
      allFarms.filter((farm) =>
        farmHasSurplus(farm, latestFarmerUpdate(farmerUpdates, farm.id), liveSignals?.signalsByFarmId[farm.id]),
      ),
    [allFarms, farmerUpdates, liveSignals],
  )
  const livePulseIds = useMemo(() => livePulsePlaceIds(pulses), [pulses])

  const activeFilterCount = [
    category !== 'todas',
    region !== 'toda',
    size !== 'todas',
    Boolean(tag),
    Boolean(harvest),
    nearSanJuan,
    favoritesOnly,
    Boolean(origin && radius !== 'toda'),
    Boolean(seasonFilter),
    bestWeatherOnly,
    openNowOnly,
    consumer !== 'todo',
    Boolean(query.trim()),
    Boolean(locationFocus),
  ].filter(Boolean).length

  const filtersActive = activeFilterCount > 0
  const checkInStamp = `${checkIns.length}:${pulseFarmIds.length}`
  const recentCheckIns = useMemo(() => {
    const byId = new Map<string, CommunityCheckIn>()
    for (const item of [...loadLocalCheckIns(), ...SEED_CHECKINS]) byId.set(item.id, item)
    return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [checkInStamp])

  const modeLabel = {
    explorar: t.modeExplore,
    planear: t.modePlanCount(routeIds.length),
    comunidad: t.modeCommunity,
  }

  useEffect(() => {
    saveCustomFarms(customFarms)
  }, [customFarms])

  useEffect(() => {
    savePassport(checkIns)
  }, [checkIns])

  useEffect(() => {
    saveCachedVisits(visitCounts)
  }, [visitCounts])

  useEffect(() => {
    saveLocalHarvestUpdates(harvestUpdates)
  }, [harvestUpdates])

  useEffect(() => {
    saveLocalEvents(events)
  }, [events])

  useEffect(() => {
    let cancelled = false
    async function hydrate() {
      const online = await pingApi()
      if (cancelled) return
      setApiOnline(online)
      if (!online) return
      const [remoteFarms, remoteUpdates, remoteEvents, stats, remoteFarmer, pulse] = await Promise.all([
        fetchCommunityFarms(),
        fetchHarvestUpdates(),
        fetchCommunityEvents(),
        fetchCommunityStats(),
        fetchFarmerUpdates(),
        fetchPulseFarmIds(),
      ])
      if (cancelled) return
      if (remoteFarms) {
        setCustomFarms((current) => {
          const merged = new Map<string, Farm>()
          for (const farm of remoteFarms) merged.set(farm.id, farm)
          for (const farm of current) {
            if (!merged.has(farm.id)) merged.set(farm.id, farm)
          }
          return [...merged.values()]
        })
      }
      if (remoteUpdates) setHarvestUpdates(remoteUpdates)
      if (remoteEvents) setEvents(remoteEvents)
      if (stats) {
        setVisitCounts(stats.visits)
        setCommunityVisits(stats.totalCheckins)
      }
      if (remoteFarmer) setFarmerUpdates(mergeFarmerUpdates(remoteFarmer))
      if (pulse) setPulseFarmIds((current) => [...new Set([...current, ...pulse])])
    }
    async function hydrateLive() {
      const file = await fetchLiveSignalsFile()
      if (!cancelled && file) setLiveSignals(file)
      const live = await fetchLiveStatus()
      if (cancelled) return
      if (live) {
        setLiveSignals({
          updatedAt: live.updatedAt,
          signalsByFarmId: { ...(file?.signalsByFarmId ?? {}), ...live.signalsByFarmId },
        })
        setPulses(mergePulses(live.pulses))
        if (live.farmerUpdates.length > 0) setFarmerUpdates(mergeFarmerUpdates(live.farmerUpdates))
      } else {
        setPulses(mergePulses(null))
      }
    }
    void hydrate()
    void hydrateLive()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!bestWeatherOnly) return
    let cancelled = false
    void fetchZoneWeather().then((zones) => {
      if (!cancelled) setZoneWeather(zones)
    })
    return () => {
      cancelled = true
    }
  }, [bestWeatherOnly])

  useEffect(() => {
    const farmId = new URLSearchParams(window.location.search).get('agricultor')
    if (!farmId) return
    setFarmerPortalId(farmId)
    setSelectedId(farmId)
    setMode('explorar')
  }, [])

  useEffect(() => {
    saveFavorites(favoriteIds)
  }, [favoriteIds])

  useEffect(() => {
    saveShoppingList(shoppingItems)
  }, [shoppingItems])

  useEffect(() => {
    if (activePlanSlug) {
      const collection = collectionBySlug(allFarms, activePlanSlug)
      const ids = collection?.farms.map((farm) => farm.id) ?? []
      if (ids.length > 0 && ids.join(',') === routeIds.join(',')) {
        window.history.replaceState(null, '', sharePlanUrl(activePlanSlug))
        return
      }
      setActivePlanSlug(null)
    }
    window.history.replaceState(null, '', shareRouteUrl(routeIds))
  }, [activePlanSlug, allFarms, routeIds])

  function toggleRoute(id: string) {
    const routeId = marketById(id)
      ? marketRouteId(id)
      : pescaderiaById(id)
        ? pescaderiaRouteId(id)
        : id
    setRouteIds((current) =>
      current.includes(routeId) ? current.filter((item) => item !== routeId) : [...current, routeId],
    )
    setShareMessage('')
  }

  function toggleFavorite(id: string) {
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  function openFarm(id: string) {
    const marketId = parseMarketRouteId(id) ?? (marketById(id) ? id : null)
    const pescaderiaId = parsePescaderiaRouteId(id) ?? (pescaderiaById(id) ? id : null)
    setDetailReturnView(mobileView)
    setSelectedId(marketId ?? pescaderiaId ?? id)
    setMode('explorar')
    setMobileView('mapa')
  }

  function closeFarm() {
    setSelectedId(null)
    setMobileView(detailReturnView)
  }

  function applySuggested(ids: string[], slug?: string) {
    setRouteIds(ids)
    setActivePlanSlug(slug ?? null)
    setSelectedId(null)
    setShareMessage('')
    setOptimizeNotice(null)
    setPlanTab('chinchorreo')
    setMode('planear')
    setMobileView('mapa')
    if (ids.length > 0) bumpRouteLog()
  }

  function addRouteStop(id: string, insertIndex: number) {
    setRouteIds((current) => {
      if (current.includes(id)) return current
      const next = [...current]
      next.splice(Math.max(0, Math.min(insertIndex, next.length)), 0, id)
      return next
    })
    setOptimizeNotice(null)
    setShareMessage('')
  }

  function optimizeCurrentRoute() {
    const before = routeDistanceMiles(routeFarms)
    const optimized = optimizeRoute(routeFarms)
    const after = routeDistanceMiles(optimized)
    const saved = Math.max(0, before - after)
    setRouteIds(optimized.map((farm) => farm.id))
    setOptimizeNotice(
      saved >= 0.2
        ? { kind: 'saved', miles: saved, minutes: driveMinutesForMiles(saved) }
        : { kind: 'already' },
    )
  }

  function applyOrigin(next: UserOrigin) {
    setOrigin(next)
    setSort('cerca')
    setRadius('toda')
    setLocationOpen(false)
    setFiltersOpen(true)
    setMode('explorar')
    setMobileView('lista')
  }

  function requestNearMe() {
    if (!navigator.geolocation) {
      setLocationMessage(t.noGps)
      setLocationOpen(true)
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false)
        applyOrigin({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: t.here,
          source: 'gps',
        })
      },
      () => {
        setLocating(false)
        setLocationMessage(t.gpsFail)
        setLocationOpen(true)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  function pickTown(town: TownOption) {
    applyOrigin({
      lat: town.lat,
      lng: town.lng,
      label: town.name,
      source: 'pueblo',
    })
  }

  function clearFilters() {
    setQuery('')
    setLocationFocus(null)
    setLocationKeyword('')
    setMapFocus(null)
    setConsumer('todo')
    setHarvest(null)
    setTag(null)
    setCategory('todas')
    setRegion('toda')
    setSize('todas')
    setNearSanJuan(false)
    setFavoritesOnly(false)
    setRadius('toda')
    setTownFilter(null)
    setSeasonFilter(null)
    setBestWeatherOnly(false)
    setOpenNowOnly(false)
  }

  function pickSeason(item: SeasonItemId | 'all' | null) {
    setSeasonFilter(item)
    setSelectedId(null)
    if (mode === 'planear') return
    setMode('explorar')
    setMobileView(window.innerWidth < 921 ? 'lista' : 'mapa')
  }

  async function shareRoute() {
    const url = shareRouteUrl(routeIds)
    const text = t.shareRouteInvite(routeFarms.length)
    const result = await shareOrCopy(url, text)
    bumpRouteLog()
    setShareMessage(result === 'copied' ? t.shareOk : result === 'shared' ? t.shareDone : `${text} ${url}`)
  }

  async function sharePlan(slug: string, farmIds: string[], title: string) {
    const url = sharePlanUrl(slug)
    const text = t.sharePlanInvite(title)
    const result = await shareOrCopy(url, text)
    setRouteIds(farmIds)
    setActivePlanSlug(slug)
    setPlanTab('chinchorreo')
    setMode('planear')
    bumpRouteLog()
    setShareMessage(result === 'copied' ? t.sharePlanOk : result === 'shared' ? t.shareDone : `${text} ${url}`)
  }

  async function shareRouteStory() {
    if (routeFarms.length === 0) return
    try {
      const blob = await createRouteStoryCard({
        lang,
        farms: routeFarms,
        milesLabel: formatMiles(routeDistanceMiles(routeFarms)),
      })
      if (storyPreviewUrl) URL.revokeObjectURL(storyPreviewUrl)
      setStoryPreviewUrl(URL.createObjectURL(blob))
      await downloadPassportStoryCard(blob, 'chinchorreo-agricultorreo.png')
      setShareMessage(t.passportShared)
    } catch {
      setShareMessage(t.passportShareFail)
    }
  }

  function handleAddFarm(input: NewFarmInput) {
    const farm = createCustomFarm(
      {
        ...input,
        lat: pendingPin?.lat ?? input.lat,
        lng: pendingPin?.lng ?? input.lng,
      },
      allFarms.map((item) => item.id),
    )
    setCustomFarms((current) => [...current, farm])
    setAddOpen(false)
    setPickingLocation(false)
    setPendingPin(null)
    setSelectedId(farm.id)
    setMode('explorar')
    setMobileView('mapa')
    void postCommunityFarm(farm).then((saved) => {
      if (!saved) return
      setApiOnline(true)
      setCustomFarms((current) => [saved, ...current.filter((item) => item.id !== saved.id && item.id !== farm.id)])
    })
  }

  async function handleCheckIn(farm: Farm, draft: CheckInDraft) {
    const note = [draft.boughtToday, draft.roadTip].filter(Boolean).join(' · ')
    const result = upsertCheckIn(checkIns, farm, note)
    setCheckIns(result.next)
    const localRecord = {
      id: `local-${Date.now()}`,
      farmId: farm.id,
      visitorName: draft.visitorName.trim() || undefined,
      photoDataUrl: draft.photoDataUrl || undefined,
      boughtToday: draft.boughtToday.trim() || undefined,
      roadTip: draft.roadTip.trim() || undefined,
      tags: draft.tags,
      verified: draft.verified,
      lat: draft.lat,
      lng: draft.lng,
      temperatureF: draft.temperatureF,
      createdAt: new Date().toISOString(),
    }
    saveLocalCheckIn(localRecord)
    if (draft.photoDataUrl) {
      setPulseFarmIds((current) => (current.includes(farm.id) ? current : [...current, farm.id]))
    }
    setVisitCounts((current) => ({
      ...current,
      [farm.id]: (current[farm.id] ?? 0) + 1,
    }))
    setCommunityVisits((current) => current + 1)
    const feed = await postFarmCheckin(farm.id, {
      visitorName: draft.visitorName,
      photoDataUrl: draft.photoDataUrl,
      boughtToday: draft.boughtToday,
      roadTip: draft.roadTip,
      tags: draft.tags,
      verified: draft.verified,
      lat: draft.lat,
      lng: draft.lng,
      temperatureF: draft.temperatureF,
    })
    if (!feed) return
    setApiOnline(true)
    setVisitCounts((current) => ({ ...current, [farm.id]: feed.visits }))
  }

  async function handlePulse(placeId: string, placeType: 'farm' | 'market' | 'pescaderia', tags: PulseTag[]) {
    const localPulse: CommunityPulse = {
      id: `local-pulse-${Date.now()}`,
      placeId,
      placeType,
      tags,
      createdAt: new Date().toISOString(),
    }
    saveLocalPulse(localPulse)
    setPulses((current) => mergePulses([localPulse, ...current]))
    const saved = await postPulse({ placeId, placeType, tags })
    if (!saved) return
    setApiOnline(true)
    setPulses((current) => mergePulses([saved, ...current]))
  }

  async function handleFarmerUpdate(input: Omit<FarmerUpdate, 'id' | 'createdAt'>) {
    const localUpdate: FarmerUpdate = {
      id: `local-farmer-${Date.now()}`,
      ...input,
      createdAt: new Date().toISOString(),
    }
    saveLocalFarmerUpdate(localUpdate)
    setFarmerUpdates((current) => mergeFarmerUpdates([localUpdate, ...current]))
    const saved = await postFarmerUpdate(input.farmId, input)
    if (!saved) return
    setApiOnline(true)
    setFarmerUpdates((current) => mergeFarmerUpdates([saved, ...current]))
  }

  async function handlePublishHarvest(input: {
    farmId: string
    farmName: string
    municipality: string
    message: string
    deal: string
    whatsapp: string
  }) {
    const localUpdate: HarvestUpdate = {
      id: `local-${Date.now()}`,
      ...input,
      example: false,
      createdAt: new Date().toISOString(),
    }
    const saved = await postHarvestUpdate(input)
    if (saved) {
      setApiOnline(true)
      setHarvestUpdates((current) => [saved, ...current.filter((item) => item.id !== saved.id)])
      return
    }
    setHarvestUpdates((current) => [localUpdate, ...current])
  }

  async function handlePublishEvent(input: {
    title: string
    farmId: string
    farmName: string
    municipality: string
    whenLabel: string
    message: string
    whatsapp: string
  }) {
    const localEvent: CommunityEvent = {
      id: `local-evento-${Date.now()}`,
      ...input,
      example: false,
      createdAt: new Date().toISOString(),
    }
    const saved = await postCommunityEvent(input)
    if (saved) {
      setApiOnline(true)
      setEvents((current) => [saved, ...current.filter((item) => item.id !== saved.id)])
      return
    }
    setEvents((current) => [localEvent, ...current])
  }

  function switchMode(next: AppMode) {
    setMode(next)
    setSelectedId(null)
    setFiltersOpen(false)
    if (next === 'explorar') setMobileView('mapa')
  }

  function returnToExploreMap() {
    switchMode('explorar')
    setMobileView('mapa')
  }

  function openAddFarm(municipality = '') {
    setAddMunicipality(municipality)
    setAddOpen(true)
    setPickingLocation(false)
  }

  function applyLocationFocus(focus: LocationFocus, keyword = '', intent = parseExploreQuery(query).intent) {
    setLocationFocus(focus)
    setLocationKeyword(keyword)
    setQuery(focus.name)
    setTownFilter(null)
    setMapFocus({
      lat: focus.lat,
      lng: focus.lng,
      zoom: focus.kind === 'region' ? 8.3 : 10.5,
      key: `${focus.kind}:${focus.name}:${Date.now()}`,
    })
    if (intent === 'dormir') setConsumer('quedarse')
    if (intent === 'pescaderia') setConsumer('pescaderias')
    if (intent === 'mercado') setConsumer('mercados-hoy')
    if (intent === 'cafe' && !keyword) setLocationKeyword('cafe')
    setMode('explorar')
    setMobileView('mapa')
    setSelectedId(null)
  }

  function submitSearch() {
    const parsed = parseExploreQuery(query)
    if (parsed.place) {
      applyLocationFocus(parsed.place, parsed.keyword, parsed.intent)
      if (window.innerWidth < 921 && queryHasProduce(query)) setMobileView('lista')
      if (queryHasProduce(query)) {
        window.setTimeout(() => {
          const target =
          window.innerWidth < 921
            ? document.querySelector('.farm-list .produce-match-block')
            : document.querySelector('.farm-list .produce-results-banner')
        target?.scrollIntoView({ block: window.innerWidth < 921 ? 'center' : 'start' })
        }, 80)
      }
      return
    }
    if (parsed.intent === 'pescaderia') setConsumer('pescaderias')
    if (parsed.intent === 'dormir') setConsumer('quedarse')
    if (parsed.intent === 'mercado') setConsumer('mercados-hoy')
    setMode('explorar')
    if (window.innerWidth < 921 && queryHasProduce(query)) setMobileView('lista')
    if (queryHasProduce(query)) {
      window.setTimeout(() => {
        const target =
          window.innerWidth < 921
            ? document.querySelector('.farm-list .produce-match-block')
            : document.querySelector('.farm-list .produce-results-banner')
        target?.scrollIntoView({ block: window.innerWidth < 921 ? 'center' : 'start' })
      }, 80)
    }
  }

  function pickProduce(id: ProduceId) {
    const label = produceLabel(id, lang)
    setQuery(label)
    setLocationFocus(null)
    setLocationKeyword('')
    setMapFocus(null)
    setConsumer('todo')
    setMode('explorar')
    setSelectedId(null)
    if (window.innerWidth < 921) setMobileView('lista')
    window.setTimeout(() => {
      const target =
        window.innerWidth < 921
          ? document.querySelector('.farm-list .produce-match-block')
          : document.querySelector('.farm-list .produce-results-banner')
      target?.scrollIntoView({ block: window.innerWidth < 921 ? 'center' : 'start' })
    }, 80)
  }

  function pickCatalogSuggestion(item: CatalogSuggestion) {
    setQuery(item.name)
    setLocationFocus(null)
    setLocationKeyword('')
    openFarm(item.id)
  }

  function renderSearch() {
    return (
      <PlaceSearch
        query={query}
        farms={allFarms}
        locating={locating}
        locationFocus={locationFocus}
        onQuery={(value) => {
          setQuery(value)
          setLocationFocus(null)
          setLocationKeyword('')
          setMapFocus(null)
          setMode('explorar')
        }}
        onPickPlace={(focus) => applyLocationFocus(focus, parseExploreQuery(query).keyword, parseExploreQuery(query).intent)}
        onPickCatalog={pickCatalogSuggestion}
        onPickProduce={pickProduce}
        showBuyChips
        onSubmit={submitSearch}
        onClearLocation={() => {
          setLocationFocus(null)
          setLocationKeyword('')
          setMapFocus(null)
          setQuery('')
        }}
        onNearMe={requestNearMe}
      />
    )
  }

  function renderExploreFilters() {
    return (
      <>
        <ExperienceBar
          consumer={consumer}
          filtersOpen={filtersOpen}
          activeFilterCount={activeFilterCount}
          onConsumer={setConsumer}
          onToggleFilters={() => setFiltersOpen((value) => !value)}
        />
        {produceQuery.concepts.length === 0 && <SeasonBanner compact active={seasonFilter} onPick={pickSeason} />}
        {filtersActive && (
          <div className="active-filter-bar">
            <span>
              {consumer === 'mercados-hoy'
                ? t.showingMarkets(visibleMarkets.length, FARMERS_MARKETS.length)
                : consumer === 'pescaderias'
                  ? t.showingPescaderias(visiblePescaderias.length, PESCADERIA_LIST.length)
                  : t.showingFarms(filteredFarms.length, allFarms.length)}
            </span>
            <button type="button" className="text-link" onClick={clearFilters}>
              {t.clearNow}
            </button>
          </div>
        )}
        {filtersOpen && (
          <FiltersPanel
            category={category}
            region={region}
            size={size}
            tag={tag}
            harvest={harvest}
            nearSanJuan={nearSanJuan}
            origin={origin}
            radius={radius}
            sort={sort}
            favoritesOnly={favoritesOnly}
            favoriteCount={favoriteIds.length}
            seasonFilter={seasonFilter}
            bestWeatherOnly={bestWeatherOnly}
            openNowOnly={openNowOnly}
            overnightOnly={consumer === 'quedarse'}
            onCategory={setCategory}
            onRegion={setRegion}
            onSize={setSize}
            onTag={setTag}
            onHarvest={setHarvest}
            onNearSanJuan={setNearSanJuan}
            onRadius={setRadius}
            onSort={setSort}
            onFavoritesOnly={setFavoritesOnly}
            onSeason={setSeasonFilter}
            onBestWeather={setBestWeatherOnly}
            onOpenNow={setOpenNowOnly}
            onOvernightOnly={(value) => setConsumer(value ? 'quedarse' : 'todo')}
            onBuildFavoritesRoute={() => applySuggested(favoriteIds)}
            onClose={() => setFiltersOpen(false)}
          />
        )}
      </>
    )
  }

  return (
    <div className={`app-shell mode-${mode}`}>
      <div className="chrome">
        <header className="topbar">
          <button
            type="button"
            className="brand-mark"
            onClick={() => {
              if (window.innerWidth < 921) returnToExploreMap()
            }}
          >
            Agricultorreo
          </button>
          <nav className="mode-nav" aria-label={t.modeExplore}>
            {MODES.map((item) => (
              <button
                key={item}
                type="button"
                className={`mode-pill${mode === item ? ' is-on' : ''}`}
                aria-pressed={mode === item}
                onClick={() => switchMode(item)}
              >
                <Icon icon={MODE_ICONS[item]} size={15} />
                {item === 'comunidad' ? t.modeCommunity : modeLabel[item]}
              </button>
            ))}
          </nav>
          <div className="mobile-pills">
            <button
              type="button"
              className="icon-pill"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
            >
              <Icon icon={theme === 'dark' ? Sun : Moon} size={16} />
            </button>
            <button
              type="button"
              className="icon-pill"
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
              aria-label={t.language}
            >
              {lang === 'es' ? 'EN' : 'ES'}
            </button>
            <button
              type="button"
              className="icon-pill icon-pill-add"
              onClick={() => openAddFarm()}
              aria-label={t.addFarm}
            >
              +
            </button>
          </div>
          <div className="top-actions">
            <div className="lang-switch" role="group" aria-label={t.language}>
              <button
                type="button"
                className={lang === 'es' ? 'is-on' : ''}
                onClick={() => setLang('es')}
              >
                ES
              </button>
              <button
                type="button"
                className={lang === 'en' ? 'is-on' : ''}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              className="icon-pill"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.lightMode : t.darkMode}
            >
              <Icon icon={theme === 'dark' ? Sun : Moon} size={16} />
            </button>
          </div>
        </header>
        {mode !== 'explorar' && (
          <button type="button" className="mobile-back-explore" onClick={returnToExploreMap}>
            {t.backToExploreMap}
          </button>
        )}
      </div>

      {mode === 'explorar' && !selectedFarm && !selectedMarket && !selectedPescaderia && (
        <div className="mobile-switch" role="tablist" aria-label={t.map}>
          <button
            type="button"
            className={mobileView === 'mapa' ? 'is-on' : ''}
            onClick={() => setMobileView('mapa')}
          >
            {t.map}
          </button>
          <button
            type="button"
            className={mobileView === 'lista' ? 'is-on' : ''}
            onClick={() => setMobileView('lista')}
          >
            {t.list}
          </button>
        </div>
      )}

      {mode === 'explorar' ? (
        <main className={`workspace view-${mobileView}${railOpen ? '' : ' rail-collapsed'}`}>
          <section className="sidebar">
            <div className="rail-toolbar">
              <p className="impact-strip rail-impact">
                {t.impactFarms(allFarms.length)} · {t.impactTowns(farmTownCount)} · {t.impactZero}
                <span className="sr-only">{t.impactVisits(communityVisits)}</span>
              </p>
              <button
                type="button"
                className="icon-pill rail-collapse"
                onClick={() => setRailOpen(false)}
                aria-label={t.hideRail}
              >
                <Icon icon={PanelLeftClose} size={16} />
              </button>
            </div>
            {townFilter && (
              <button type="button" className="town-filter-chip" onClick={() => setTownFilter(null)}>
                {townFilter} · {t.townFilterClear}
              </button>
            )}
            <div className="list-controls">
            {renderSearch()}
            {renderExploreFilters()}
            {surplusStripOpen && produceQuery.concepts.length === 0 && consumer !== 'mercados-hoy' && consumer !== 'pescaderias' && (
              <SurplusStrip
                farms={surplusFarms}
                noteFor={(farm) =>
                  farmSurplus(
                    farm,
                    latestFarmerUpdate(farmerUpdates, farm.id),
                    liveSignals?.signalsByFarmId[farm.id],
                    lang,
                  )?.note ?? ''
                }
                onOpen={openFarm}
                onDismiss={() => setSurplusStripOpen(false)}
              />
            )}
            </div>
            <div className="farm-list">
              {produceQuery.concepts.length > 0 && consumer !== 'mercados-hoy' && consumer !== 'pescaderias' && (
                <div className="produce-results-banner">
                  <p>
                    {t.produceResults(
                      filteredFarms.length,
                      visibleMarkets.length,
                      produceSearchPhrase(produceQuery.concepts, lang),
                    )}
                  </p>
                  {produceQuery.mentionsPeppers && <p className="produce-tip">{t.producePepperTip}</p>}
                </div>
              )}
              {consumer === 'mercados-hoy' ? (
                visibleMarkets.length === 0 ? (
                  <p className="empty-list">{t.emptyMarkets}</p>
                ) : (
                  visibleMarkets.map((market) => (
                    <MarketCard
                      key={market.id}
                      market={market}
                      inRoute={routeIds.includes(marketRouteId(market.id))}
                      placeNote={locationFocus ? focusDistanceLabel(market, locationFocus, lang) : undefined}
                      produceMatch={
                        produceQuery.concepts.length > 0
                          ? matchMarketProduce(market, produceSearchText, lang)
                          : undefined
                      }
                      onOpen={() => openFarm(market.id)}
                      onToggleRoute={() => toggleRoute(market.id)}
                    />
                  ))
                )
              ) : consumer === 'pescaderias' ? (
                visiblePescaderias.length === 0 ? (
                  <p className="empty-list">{t.emptyPescaderias}</p>
                ) : (
                  visiblePescaderias.map((item) => (
                    <PescaderiaCard
                      key={item.id}
                      item={item}
                      inRoute={routeIds.includes(pescaderiaRouteId(item.id))}
                      placeNote={locationFocus ? focusDistanceLabel(item, locationFocus, lang) : undefined}
                      onOpen={() => openFarm(item.id)}
                      onToggleRoute={() => toggleRoute(item.id)}
                    />
                  ))
                )
              ) : filteredFarms.length === 0 &&
                !(showMarketsInList && visibleMarkets.length > 0) &&
                !(query.trim() && visiblePescaderias.length > 0) &&
                !(locationFocus && visiblePescaderias.length > 0) ? (
                <p className="empty-list">{favoritesOnly ? t.emptyFavorites : t.emptyFilters}</p>
              ) : (
                <>
                  {filteredFarms.map((farm) => (
                    <FarmCard
                      key={farm.id}
                      farm={farm}
                      selected={farm.id === selectedId}
                      inRoute={routeIds.includes(farm.id)}
                      favorite={favoriteIds.includes(farm.id)}
                      visited={checkIns.some((item) => item.farmId === farm.id)}
                      visitCount={visitCounts[farm.id] ?? 0}
                      origin={origin}
                      photo={listPhotos.get(farm.id)}
                      placeNote={locationFocus ? focusDistanceLabel(farm, locationFocus, lang) : undefined}
                      produceMatch={
                        produceQuery.concepts.length > 0 ? matchFarmProduce(farm, produceSearchText, lang) : undefined
                      }
                      produceQuery={produceQuery.concepts}
                      trust={trustForPlace(
                        farm.id,
                        liveSignals?.signalsByFarmId[farm.id],
                        pulses,
                        latestFarmerUpdate(farmerUpdates, farm.id),
                      )}
                      surplusNote={
                        farmSurplus(
                          farm,
                          latestFarmerUpdate(farmerUpdates, farm.id),
                          liveSignals?.signalsByFarmId[farm.id],
                          lang,
                        )?.note
                      }
                      onOpen={() => openFarm(farm.id)}
                      onToggleRoute={() => toggleRoute(farm.id)}
                      onToggleFavorite={() => toggleFavorite(farm.id)}
                    />
                  ))}
                  {showMarketsInList &&
                    visibleMarkets.map((market) => (
                      <MarketCard
                        key={market.id}
                        market={market}
                        inRoute={routeIds.includes(marketRouteId(market.id))}
                        placeNote={locationFocus ? focusDistanceLabel(market, locationFocus, lang) : undefined}
                        produceMatch={
                          produceQuery.concepts.length > 0
                            ? matchMarketProduce(market, produceSearchText, lang)
                            : undefined
                        }
                        onOpen={() => openFarm(market.id)}
                        onToggleRoute={() => toggleRoute(market.id)}
                      />
                    ))}
                  {(locationFocus || query.trim()) &&
                    consumer !== 'quedarse' &&
                    visiblePescaderias.map((item) => (
                      <PescaderiaCard
                        key={item.id}
                        item={item}
                        inRoute={routeIds.includes(pescaderiaRouteId(item.id))}
                        placeNote={locationFocus ? focusDistanceLabel(item, locationFocus, lang) : undefined}
                        onOpen={() => openFarm(item.id)}
                        onToggleRoute={() => toggleRoute(item.id)}
                      />
                    ))}
                </>
              )}
            </div>
          </section>

          <section className={`map-pane${theme === 'dark' ? ' is-dark' : ''}`}>
            {!railOpen && (
              <button
                type="button"
                className="rail-reopen"
                onClick={() => setRailOpen(true)}
                aria-label={t.showRail}
              >
                <Icon icon={PanelLeftOpen} size={16} />
                {t.showRail}
              </button>
            )}
            <div className="floating-map-controls">
              {renderSearch()}
              {renderExploreFilters()}
              {surplusStripOpen && produceQuery.concepts.length === 0 && consumer !== 'mercados-hoy' && consumer !== 'pescaderias' && (
                <SurplusStrip
                  farms={surplusFarms}
                  noteFor={(farm) =>
                    farmSurplus(
                      farm,
                      latestFarmerUpdate(farmerUpdates, farm.id),
                      liveSignals?.signalsByFarmId[farm.id],
                      lang,
                    )?.note ?? ''
                  }
                  onOpen={openFarm}
                  onDismiss={() => setSurplusStripOpen(false)}
                />
              )}
            </div>
            <FarmMap
              farms={
                consumer === 'mercados-hoy' || consumer === 'pescaderias'
                  ? mapFarms.filter((farm) => routeIds.includes(farm.id) || farm.id === selectedId)
                  : mapFarms
              }
              selectedId={selectedId}
              routeIds={routeIds}
              pickingLocation={pickingLocation}
              pendingPin={pendingPin}
              origin={origin}
              layoutKey={`${mobileView}-${filtersOpen ? 'filters' : 'map'}-${theme}-${mode}-${consumer}`}
              panelOpen={Boolean(selectedId)}
              photos={catalogPhotos}
              pulseFarmIds={pulseFarmIds}
              livePulseIds={livePulseIds}
              farmerUpdates={farmerUpdates}
              markets={showMarketsOnMap ? visibleMarkets : selectedMarket ? [selectedMarket] : []}
              pescaderias={
                showPescaderiasOnMap ? visiblePescaderias : selectedPescaderia ? [selectedPescaderia] : []
              }
              focusPlace={mapFocus}
              onSelectFarm={openFarm}
              onToggleRoute={toggleRoute}
              onPickLocation={(lat, lng) => {
                setPendingPin({ lat, lng })
                setPickingLocation(false)
                setAddOpen(true)
              }}
            />
            {routeIds.length > 0 && (
              <div className="route-hud">
                <div>
                  <strong>{t.chinchorreo}</strong>
                  <span>
                    {t.routeHudStops(routeFarms.length)} · {formatMiles(routeSummary(routeFarms).miles)} · ~
                    {routeSummary(routeFarms).minutes} min
                  </span>
                </div>
                <button type="button" className="btn btn-maps" onClick={() => void shareRouteStory()}>
                  {t.shareRouteStory}
                </button>
              </div>
            )}
            {pickingLocation && (
              <div className="pick-banner">
                {t.pickPin}
                <button
                  type="button"
                  onClick={() => {
                    setPickingLocation(false)
                    setAddOpen(true)
                  }}
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </section>
        </main>
      ) : (
        <main className="mode-stage">
          {mode === 'planear' && (
            <PlanHub
              tab={planTab}
              onTab={setPlanTab}
              farms={allFarms}
              routeFarms={routeFarms}
              origin={origin}
              events={events}
              apiOnline={apiOnline}
              routeIds={routeIds}
              shoppingItems={shoppingItems}
              startFromCurrentLocation={startFromCurrentLocation}
              shareMessage={shareMessage}
              storyPreviewUrl={storyPreviewUrl}
              optimizeMessage={
                optimizeNotice?.kind === 'saved'
                  ? t.optimizedSaved(formatMiles(optimizeNotice.miles), optimizeNotice.minutes)
                  : optimizeNotice?.kind === 'already'
                    ? t.optimizedAlready
                    : ''
              }
              seasonFilter={seasonFilter}
              onSeasonPick={pickSeason}
              onOpenFarm={openFarm}
              onToggleRoute={toggleRoute}
              onNeedGps={requestNearMe}
              onLoadRoute={applySuggested}
              onSharePlan={(slug, farmIds, title) => {
                void sharePlan(slug, farmIds, title)
              }}
              onMove={(index, direction) => setRouteIds((current) => moveItem(current, index, direction))}
              onRemove={(id) => setRouteIds((current) => current.filter((item) => item !== id))}
              onOptimize={optimizeCurrentRoute}
              onClear={() => {
                setRouteIds([])
                setActivePlanSlug(null)
                setShareMessage('')
                setOptimizeNotice(null)
                if (storyPreviewUrl) URL.revokeObjectURL(storyPreviewUrl)
                setStoryPreviewUrl('')
              }}
              onToggleStart={setStartFromCurrentLocation}
              onShare={() => {
                void shareRoute()
              }}
              onShareStory={() => {
                void shareRouteStory()
              }}
              onAddStop={addRouteStop}
              onToggleShoppingItem={(id) => {
                const custom = customShoppingItems.find((item) => item.id === id)
                if (custom) {
                  setCustomShoppingItems((current) =>
                    current.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item)),
                  )
                  return
                }
                setCheckedShoppingIds((current) =>
                  current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
                )
              }}
              onAddShoppingItem={(label) =>
                setCustomShoppingItems((current) => [...current, createCustomShoppingItem(label)])
              }
              onRemoveShoppingItem={(id) =>
                setCustomShoppingItems((current) => current.filter((item) => item.id !== id))
              }
              onPublishEvent={handlePublishEvent}
              onSeeMap={() => switchMode('explorar')}
            />
          )}
          {mode === 'comunidad' && (
            <CommunityHub
              tab={communityTab}
              onTab={setCommunityTab}
              farms={allFarms}
              checkIns={checkIns}
              harvestUpdates={harvestUpdates}
              farmerUpdates={farmerUpdates}
              recentCheckIns={recentCheckIns}
              apiOnline={apiOnline}
              onOpenFarm={openFarm}
              onSelectTown={(name) => {
                setTownFilter(name)
                setQuery('')
                switchMode('explorar')
                setMobileView('lista')
              }}
              onAddFarmTown={(name) => openAddFarm(name)}
              onPublishHarvest={handlePublishHarvest}
              onOpenFarmerPortal={() => setFarmerPortalId(allFarms[0]?.id ?? null)}
              onSupportLocal={() => {
                switchMode('explorar')
                setConsumer('compra-semana')
                setMobileView(window.innerWidth < 921 ? 'lista' : 'mapa')
              }}
            />
          )}
        </main>
      )}

      {selectedPescaderia && (
        <PescaderiaDetail
          key={selectedPescaderia.id}
          item={selectedPescaderia}
          inRoute={routeIds.includes(pescaderiaRouteId(selectedPescaderia.id))}
          origin={origin}
          pulses={pulses}
          onClose={closeFarm}
          onToggleRoute={() => toggleRoute(selectedPescaderia.id)}
          onPulse={(tags) => handlePulse(selectedPescaderia.id, 'pescaderia', tags)}
        />
      )}

      {selectedMarket && (
        <MarketDetail
          key={selectedMarket.id}
          market={selectedMarket}
          inRoute={routeIds.includes(marketRouteId(selectedMarket.id))}
          origin={origin}
          pulses={pulses}
          onClose={closeFarm}
          onToggleRoute={() => toggleRoute(selectedMarket.id)}
          onPulse={(tags) => handlePulse(selectedMarket.id, 'market', tags)}
        />
      )}

      {selectedFarm && (
        <FarmDetail
          key={selectedFarm.id}
          farm={selectedFarm}
          allFarms={allFarms}
          inRoute={routeIds.includes(selectedFarm.id)}
          favorite={favoriteIds.includes(selectedFarm.id)}
          origin={origin}
          checkIn={checkIns.find((item) => item.farmId === selectedFarm.id) ?? null}
          visitCount={visitCounts[selectedFarm.id] ?? 0}
          photo={catalogPhotos.get(selectedFarm.id)}
          photos={catalogPhotos}
          farmerUpdate={latestFarmerUpdate(farmerUpdates, selectedFarm.id)}
          liveSignal={liveSignals?.signalsByFarmId[selectedFarm.id]}
          pulses={pulses}
          routeIds={routeIds}
          onClose={closeFarm}
          onToggleRoute={() => toggleRoute(selectedFarm.id)}
          onToggleFavorite={() => toggleFavorite(selectedFarm.id)}
          onReport={() => setReportFarm(selectedFarm)}
          onCheckIn={(draft) => handleCheckIn(selectedFarm, draft)}
          onPulse={(tags) => handlePulse(selectedFarm.id, 'farm', tags)}
          onOpenFarmerPortal={() => setFarmerPortalId(selectedFarm.id)}
          onOpenFarm={openFarm}
          onAddNearby={(id) => {
            if (!routeIds.includes(id)) toggleRoute(id)
          }}
        />
      )}

      {farmerPortalId && (
        <FarmerPortal
          key={farmerPortalId}
          farms={allFarms}
          farmId={farmerPortalId}
          existing={latestFarmerUpdate(farmerUpdates, farmerPortalId)}
          onClose={() => setFarmerPortalId(null)}
          onFarmChange={setFarmerPortalId}
          onSubmit={handleFarmerUpdate}
        />
      )}

      {addOpen && (
        <AddFarmModal
          pendingPin={pendingPin}
          pickingLocation={pickingLocation}
          initialMunicipality={addMunicipality}
          onClose={() => {
            setAddOpen(false)
            setPickingLocation(false)
            setPendingPin(null)
            setAddMunicipality('')
          }}
          onStartPicking={() => {
            setPickingLocation(true)
            setMode('explorar')
            setMobileView('mapa')
          }}
          onSubmit={handleAddFarm}
        />
      )}

      {locationOpen && (
        <LocationModal
          towns={towns}
          message={locationMessage}
          onPickTown={pickTown}
          onClose={() => setLocationOpen(false)}
        />
      )}

      {reportFarm && (
        <ReportModal
          farm={reportFarm}
          onClose={() => setReportFarm(null)}
          onSubmit={(note) =>
            saveReport({
              farmId: reportFarm.id,
              farmName: reportFarm.name,
              note,
              createdAt: new Date().toISOString(),
            })
          }
        />
      )}

      <nav className="bottom-tabs" aria-label={t.modeExplore}>
        {MODES.map((item) => (
          <button
            key={item}
            type="button"
            className={`${mode === item ? 'is-on' : ''}${item === 'explorar' ? ' is-explore' : ''}`}
            aria-pressed={mode === item}
            onClick={() => switchMode(item)}
          >
            <Icon icon={MODE_ICONS[item]} size={item === 'explorar' ? 20 : 18} strokeWidth={item === 'explorar' ? 2.4 : 1.8} />
            {item === 'comunidad' ? t.modeCommunityShort : modeLabel[item]}
          </button>
        ))}
      </nav>
    </div>
  )
}
