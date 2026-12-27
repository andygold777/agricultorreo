import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import type { Farm, FarmerUpdate, FarmersMarket, Pescaderia, UserOrigin } from '../types'
import { marketSchedule, marketStatus } from '../lib/marketHours'
import { driveMinutesBetween, driveMinutesFromSanJuan } from '../lib/geo'
import type { FarmPhotoInfo } from '../lib/farmPhotos'
import { farmPinKind, FARM_PIN_COLORS } from '../lib/farmPins'
import {
  DAY_SKY,
  FARM_PITCH,
  FARM_ZOOM,
  FLY_MS,
  ISLAND_BEARING,
  islandCenter,
  islandPitch,
  islandZoom,
  MAP_ATTRIBUTION,
  mapStyleFor,
  SATELLITE_STYLE,
  TERRARIUM_TILES,
  type MapStyleId,
} from '../lib/mapCamera'
import { useI18n } from '../lib/i18n'
import { fetchZoneWeather, type ZoneWeather } from '../lib/microclimate'
import { fetchRainViewerFrames, formatRadarTime, type RainViewerFrame } from '../lib/rainviewer'
import { latestFarmerUpdate } from '../lib/farmerUpdates'
import { TelemetryBar } from './TelemetryBar'
import 'maplibre-gl/dist/maplibre-gl.css'

setWorkerUrl(workerUrl)

interface FarmMapProps {
  farms: Farm[]
  selectedId: string | null
  routeIds: string[]
  pickingLocation: boolean
  pendingPin: { lat: number; lng: number } | null
  origin: UserOrigin | null
  layoutKey: string
  panelOpen: boolean
  photos: Map<string, FarmPhotoInfo>
  pulseFarmIds: string[]
  livePulseIds: string[]
  farmerUpdates: FarmerUpdate[]
  markets: FarmersMarket[]
  pescaderias: Pescaderia[]
  focusPlace: { lat: number; lng: number; zoom: number; key: string } | null
  onSelectFarm: (id: string) => void
  onPreviewFarm?: (id: string) => void
  onToggleRoute: (id: string) => void
  onPickLocation: (lat: number, lng: number) => void
}

interface Cluster {
  id: string
  lat: number
  lng: number
  farms: Farm[]
}

function firstSymbolLayer(map: MapLibreMap): string | undefined {
  return map.getStyle().layers?.find((layer) => layer.type === 'symbol')?.id
}

function addTerrain(map: MapLibreMap) {
  if (!map.getSource('pr-dem')) {
    map.addSource('pr-dem', {
      type: 'raster-dem',
      tiles: [TERRARIUM_TILES],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
    })
  }
  if (!map.getSource('pr-hillshade-dem')) {
    map.addSource('pr-hillshade-dem', {
      type: 'raster-dem',
      tiles: [TERRARIUM_TILES],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
    })
  }
  if (!map.getLayer('pr-hillshade')) {
    map.addLayer(
      {
        id: 'pr-hillshade',
        type: 'hillshade',
        source: 'pr-hillshade-dem',
        paint: {
          'hillshade-exaggeration': 0.22,
          'hillshade-shadow-color': '#6f8f45',
          'hillshade-highlight-color': '#f7ffe8',
          'hillshade-accent-color': '#b7d27a',
        },
      },
      firstSymbolLayer(map),
    )
  }
  map.setTerrain({ source: 'pr-dem', exaggeration: 2.2 })
  map.setSky({ ...DAY_SKY })
}

function setRouteLine(map: MapLibreMap, farms: Farm[]) {
  const data = {
    type: 'Feature' as const,
    properties: {},
    geometry: {
      type: 'LineString' as const,
      coordinates: farms.map((farm) => [farm.lng, farm.lat]),
    },
  }
  const source = map.getSource('chinchorreo-route') as GeoJSONSource | undefined
  if (source) {
    source.setData(data)
    return
  }
  map.addSource('chinchorreo-route', { type: 'geojson', data })
  map.addLayer({
    id: 'chinchorreo-route-glow',
    type: 'line',
    source: 'chinchorreo-route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#D9A441',
      'line-width': 12,
      'line-opacity': 0.32,
      'line-blur': 1.4,
    },
  })
  map.addLayer({
    id: 'chinchorreo-route',
    type: 'line',
    source: 'chinchorreo-route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': '#F0C56A',
      'line-width': 4.2,
      'line-opacity': 0.96,
    },
  })
}

function clusterFarms(map: MapLibreMap, farms: Farm[]): Array<Farm | Cluster> {
  if (farms.length <= 1) return farms
  const radiusPx = window.innerWidth < 921 ? 54 : 38
  const remaining = [...farms]
  const items: Array<Farm | Cluster> = []
  while (remaining.length > 0) {
    const seed = remaining.shift()
    if (!seed) break
    const seedPoint = map.project([seed.lng, seed.lat])
    const group = [seed]
    for (let index = remaining.length - 1; index >= 0; index -= 1) {
      const candidate = remaining[index]
      const point = map.project([candidate.lng, candidate.lat])
      if (seedPoint.dist(point) <= radiusPx) {
        group.push(candidate)
        remaining.splice(index, 1)
      }
    }
    if (group.length === 1) {
      items.push(seed)
      continue
    }
    items.push({
      id: `cluster-${group.map((farm) => farm.id).join('-')}`,
      lat: group.reduce((sum, farm) => sum + farm.lat, 0) / group.length,
      lng: group.reduce((sum, farm) => sum + farm.lng, 0) / group.length,
      farms: group,
    })
  }
  return items
}

function isCluster(item: Farm | Cluster): item is Cluster {
  return 'farms' in item
}

function photoPinElement(
  farm: Farm,
  photo: FarmPhotoInfo | undefined,
  selected: boolean,
  pulse = false,
): HTMLButtonElement {
  const kind = farmPinKind(farm)
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `photo-pin${selected ? ' is-selected' : ''}${pulse ? ' has-pulse' : ''}`
  button.dataset.farmId = farm.id
  button.setAttribute('aria-label', `${farm.name} · ${farm.municipality}`)
  const frame = document.createElement('span')
  frame.className = 'photo-pin-frame'
  const img = document.createElement('img')
  img.alt = ''
  img.src = photo?.src ?? ''
  img.decoding = 'async'
  img.addEventListener('error', () => {
    img.remove()
    frame.classList.add('is-fallback')
  })
  const dot = document.createElement('i')
  dot.className = `photo-pin-dot pin-${kind}`
  dot.style.background = FARM_PIN_COLORS[kind]
  const label = document.createElement('span')
  label.className = 'photo-pin-label'
  label.textContent = `${farm.name} · ${farm.municipality}`
  frame.append(img, dot)
  button.append(frame, label)
  return button
}

function marketPinElement(market: FarmersMarket, selected: boolean, pulse: boolean, label: string): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `market-pin${selected ? ' is-selected' : ''}${pulse ? ' has-live-pulse' : ''}`
  button.dataset.marketId = market.id
  button.setAttribute('aria-label', `${market.name} · ${market.municipality}`)
  button.innerHTML =
    '<span class="market-pin-badge" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></svg></span>'
  const caption = document.createElement('span')
  caption.className = 'photo-pin-label'
  caption.textContent = label
  button.append(caption)
  return button
}

function pescaderiaPinElement(item: Pescaderia, selected: boolean, pulse: boolean, label: string): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = `pescaderia-pin${selected ? ' is-selected' : ''}${pulse ? ' has-live-pulse' : ''}`
  button.dataset.pescaderiaId = item.id
  button.setAttribute('aria-label', `${item.name} · ${item.municipality}`)
  button.innerHTML =
    '<span class="pescaderia-pin-badge" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/><path d="M10.46 7.26C10.2 5.88 9.17 4.24 8 3h5.8a2 2 0 0 1 1.98 1.67l.23 1.4"/><path d="m16.01 17.93-.23 1.4A2 2 0 0 1 13.8 21H9.5a5.96 5.96 0 0 0 1.49-3.98"/></svg></span>'
  const caption = document.createElement('span')
  caption.className = 'photo-pin-label'
  caption.textContent = label
  button.append(caption)
  return button
}

function clusterElement(count: number): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'photo-cluster'
  button.textContent = `+${count}`
  button.setAttribute('aria-label', `${count} fincas`)
  return button
}

function routeMedalElement(stop: number): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'route-medal'
  button.textContent = String(stop)
  return button
}

export function FarmMap({
  farms,
  selectedId,
  routeIds,
  pickingLocation,
  pendingPin,
  origin,
  layoutKey,
  panelOpen,
  photos,
  pulseFarmIds,
  livePulseIds,
  farmerUpdates,
  markets,
  pescaderias,
  focusPlace,
  onSelectFarm,
  onPreviewFarm,
  onToggleRoute,
  onPickLocation,
}: FarmMapProps) {
  const { lang, t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const markersRef = useRef<Marker[]>([])
  const climateMarkersRef = useRef<Marker[]>([])
  const [ready, setReady] = useState(false)
  const [viewTick, setViewTick] = useState(0)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const previewIdRef = useRef<string | null>(null)
  const [terrainOn, setTerrainOn] = useState(true)
  const [mapStyle, setMapStyle] = useState<MapStyleId>('satellite')
  const appliedStyleRef = useRef<MapStyleId>('satellite')
  const [radarOn, setRadarOn] = useState(false)
  const [radarFrames, setRadarFrames] = useState<RainViewerFrame[]>([])
  const [radarIndex, setRadarIndex] = useState(0)
  const [radarPlaying, setRadarPlaying] = useState(true)
  const [radarLabel, setRadarLabel] = useState('')
  const [zoneWeather, setZoneWeather] = useState<ZoneWeather[]>([])
  const previewFarm = farms.find((farm) => farm.id === previewId) ?? null
  const previewMarket = markets.find((market) => market.id === previewId) ?? null
  const previewPescaderia = pescaderias.find((item) => item.id === previewId) ?? null
  const routeFarms = useMemo(
    () =>
      routeIds
        .map((id) => farms.find((farm) => farm.id === id))
        .filter((farm): farm is Farm => Boolean(farm)),
    [farms, routeIds],
  )

  useEffect(() => {
    const node = containerRef.current
    if (!node) return
    const map = new MapLibreMap({
      container: node,
      style: SATELLITE_STYLE,
      center: islandCenter(),
      zoom: islandZoom(),
      pitch: islandPitch(),
      bearing: ISLAND_BEARING,
      maxPitch: 72,
      attributionControl: { compact: true, customAttribution: MAP_ATTRIBUTION },
      canvasContextAttributes: { preserveDrawingBuffer: true, antialias: true },
    })
    mapRef.current = map
    appliedStyleRef.current = 'satellite'
    const onReady = () => {
      addTerrain(map)
      setReady(true)
      setViewTick((tick) => tick + 1)
    }
    map.on('load', onReady)
    map.on('idle', () => {
      node.dataset.mapIdle = 'true'
    })
    map.on('moveend', () => setViewTick((tick) => tick + 1))
    map.on('zoomend', () => setViewTick((tick) => tick + 1))
    ;(window as Window & { __prMap?: MapLibreMap }).__prMap = map
    return () => {
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []
      climateMarkersRef.current.forEach((marker) => marker.remove())
      climateMarkersRef.current = []
      map.remove()
      mapRef.current = null
      setReady(false)
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (appliedStyleRef.current === mapStyle) return
    appliedStyleRef.current = mapStyle
    setReady(false)
    map.setStyle(mapStyleFor(mapStyle))
    const onStyle = () => {
      addTerrain(map)
      if (terrainOn) map.setTerrain({ source: 'pr-dem', exaggeration: 2.2 })
      else map.setTerrain(null)
      map.setSky({ ...DAY_SKY })
      setReady(true)
      setViewTick((tick) => tick + 1)
    }
    map.once('style.load', onStyle)
  }, [mapStyle, ready, terrainOn])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const handleClick = (event: MapLayerMouseEvent) => {
      if (!pickingLocation) return
      onPickLocation(event.lngLat.lat, event.lngLat.lng)
    }
    map.on('click', handleClick)
    map.getCanvas().style.cursor = pickingLocation ? 'crosshair' : ''
    return () => {
      map.off('click', handleClick)
    }
  }, [onPickLocation, pickingLocation, ready])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    map.resize()
  }, [layoutKey, ready])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (terrainOn) map.setTerrain({ source: 'pr-dem', exaggeration: 2.2 })
    else map.setTerrain(null)
    map.easeTo({
      pitch: terrainOn ? islandPitch() : 0,
      duration: 700,
    })
  }, [ready, terrainOn])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (routeFarms.length >= 2) setRouteLine(map, routeFarms)
    else if (map.getSource('chinchorreo-route')) setRouteLine(map, [])
  }, [ready, routeFarms])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    if (selectedId) {
      const farm = farms.find((item) => item.id === selectedId)
      const market = markets.find((item) => item.id === selectedId)
      const pescaderia = pescaderias.find((item) => item.id === selectedId)
      const target = farm ?? market ?? pescaderia
      if (!target) return
      map.flyTo({
        center: [target.lng, target.lat],
        zoom: FARM_ZOOM,
        pitch: terrainOn ? FARM_PITCH : 0,
        duration: FLY_MS,
        essential: true,
      })
      return
    }
    if (focusPlace) {
      map.flyTo({
        center: [focusPlace.lng, focusPlace.lat],
        zoom: focusPlace.zoom,
        pitch: terrainOn ? FARM_PITCH : 0,
        duration: FLY_MS,
        essential: true,
      })
      return
    }
    if (routeFarms.length >= 2) {
      const lngs = routeFarms.map((farm) => farm.lng)
      const lats = routeFarms.map((farm) => farm.lat)
      map.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        {
          padding: window.innerWidth < 921 ? 72 : { top: 120, right: panelOpen ? 420 : 80, bottom: 120, left: 400 },
          pitch: terrainOn ? islandPitch() : 0,
          duration: FLY_MS,
          maxZoom: 11.4,
        },
      )
    }
  }, [farms, focusPlace, markets, panelOpen, pescaderias, ready, routeFarms, selectedId, terrainOn])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []

    const routeSet = new Set(routeIds)
    const farmPins = farms.filter((farm) => !farm.id.startsWith('mkt:') && !farm.id.startsWith('pes:'))
    const pinned = farmPins.filter((farm) => routeSet.has(farm.id) || farm.id === selectedId)
    const rest = farmPins.filter((farm) => !routeSet.has(farm.id) && farm.id !== selectedId)
    const items = clusterFarms(map, rest)

    const addMarker = (lng: number, lat: number, element: HTMLElement) => {
      const marker = new Marker({ element, anchor: 'center' }).setLngLat([lng, lat]).addTo(map)
      markersRef.current.push(marker)
    }

    for (const item of items) {
      if (isCluster(item)) {
        const element = clusterElement(item.farms.length)
        element.addEventListener('click', (event) => {
          event.stopPropagation()
          const lngs = item.farms.map((farm) => farm.lng)
          const lats = item.farms.map((farm) => farm.lat)
          map.fitBounds(
            [
              [Math.min(...lngs), Math.min(...lats)],
              [Math.max(...lngs), Math.max(...lats)],
            ],
            { padding: 80, duration: FLY_MS, maxZoom: 12.4, pitch: terrainOn ? FARM_PITCH : 0 },
          )
        })
        addMarker(item.lng, item.lat, element)
        continue
      }
      const element = photoPinElement(
        item,
        photos.get(item.id),
        false,
        pulseFarmIds.includes(item.id) || livePulseIds.includes(item.id),
      )
      if (livePulseIds.includes(item.id)) element.classList.add('has-live-pulse')
      const revealFarm = (fly: boolean) => {
        const already = previewIdRef.current === item.id
        previewIdRef.current = item.id
        setPreviewId(item.id)
        onPreviewFarm?.(item.id)
        if (!fly || already) return
        map.flyTo({
          center: [item.lng, item.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      }
      element.addEventListener('mouseenter', () => {
        if (window.innerWidth < 921) return
        revealFarm(true)
      })
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        previewIdRef.current = item.id
        setPreviewId(item.id)
        onPreviewFarm?.(item.id)
        map.flyTo({
          center: [item.lng, item.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      })
      addMarker(item.lng, item.lat, element)
    }

    for (const farm of pinned) {
      const routeIndex = routeIds.indexOf(farm.id)
      const element =
        routeIndex >= 0
          ? routeMedalElement(routeIndex + 1)
          : photoPinElement(
              farm,
              photos.get(farm.id),
              farm.id === selectedId,
              pulseFarmIds.includes(farm.id) || livePulseIds.includes(farm.id),
            )
      if (livePulseIds.includes(farm.id)) element.classList.add('has-live-pulse')
      const revealPinned = (fly: boolean) => {
        const already = previewIdRef.current === farm.id
        previewIdRef.current = farm.id
        setPreviewId(farm.id)
        onPreviewFarm?.(farm.id)
        if (!fly || already) return
        map.flyTo({
          center: [farm.lng, farm.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      }
      element.addEventListener('mouseenter', () => {
        if (window.innerWidth < 921) return
        revealPinned(true)
      })
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        previewIdRef.current = farm.id
        setPreviewId(farm.id)
        onPreviewFarm?.(farm.id)
        map.flyTo({
          center: [farm.lng, farm.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      })
      addMarker(farm.lng, farm.lat, element)
    }

    for (const market of markets) {
      const element = marketPinElement(
        market,
        market.id === selectedId,
        livePulseIds.includes(market.id),
        `${lang === 'en' ? market.nameEn : market.name} · ${market.municipality}`,
      )
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        previewIdRef.current = market.id
        setPreviewId(market.id)
        map.flyTo({
          center: [market.lng, market.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      })
      addMarker(market.lng, market.lat, element)
    }

    for (const item of pescaderias) {
      const element = pescaderiaPinElement(
        item,
        item.id === selectedId,
        livePulseIds.includes(item.id),
        `${item.name} · ${item.municipality}`,
      )
      element.addEventListener('click', (event) => {
        event.stopPropagation()
        previewIdRef.current = item.id
        setPreviewId(item.id)
        map.flyTo({
          center: [item.lng, item.lat],
          zoom: FARM_ZOOM,
          pitch: terrainOn ? FARM_PITCH : 0,
          duration: FLY_MS,
          essential: true,
        })
      })
      addMarker(item.lng, item.lat, element)
    }

    if (origin) {
      const body = document.createElement('div')
      body.className = 'origin-pin-maplibre'
      body.textContent = t.youAreHere
      addMarker(origin.lng, origin.lat, body)
    }
    if (pendingPin) {
      const body = document.createElement('div')
      body.className = 'pending-pin-maplibre'
      addMarker(pendingPin.lng, pendingPin.lat, body)
    }
  }, [
    farms,
    onPreviewFarm,
    origin,
    pendingPin,
    photos,
    pulseFarmIds,
    livePulseIds,
    markets,
    pescaderias,
    lang,
    ready,
    routeIds,
    selectedId,
    t.youAreHere,
    terrainOn,
    viewTick,
  ])

  function zoomBy(delta: number) {
    const map = mapRef.current
    if (!map) return
    map.easeTo({ zoom: map.getZoom() + delta, duration: 280 })
  }

  function resetIsland() {
    const map = mapRef.current
    if (!map) return
    setPreviewId(null)
    map.flyTo({
      center: islandCenter(),
      zoom: islandZoom(),
      pitch: terrainOn ? islandPitch() : 0,
      bearing: ISLAND_BEARING,
      duration: FLY_MS,
    })
  }

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready) return
    const activeMap = map
    let cancelled = false

    function clearRadarLayers() {
      const style = activeMap.getStyle()
      const layerIds = (style.layers ?? [])
        .map((layer) => layer.id)
        .filter((id) => id.startsWith('rainviewer-radar'))
      for (const id of layerIds) {
        if (activeMap.getLayer(id)) activeMap.removeLayer(id)
      }
      for (const sourceId of Object.keys(style.sources ?? {})) {
        if (sourceId.startsWith('rainviewer-radar') && activeMap.getSource(sourceId)) {
          activeMap.removeSource(sourceId)
        }
      }
    }

    async function syncRadar() {
      if (!radarOn) {
        clearRadarLayers()
        setRadarFrames([])
        setRadarLabel('')
        return
      }
      const frames = await fetchRainViewerFrames(6)
      if (cancelled) return
      if (frames.length === 0) {
        setRadarLabel(t.radarUnavailable)
        return
      }
      clearRadarLayers()
      frames.forEach((frame, index) => {
        const id = `rainviewer-radar-${index}`
        activeMap.addSource(id, {
          type: 'raster',
          tiles: [frame.tileUrl],
          tileSize: 256,
          maxzoom: 7,
        })
        activeMap.addLayer({
          id,
          type: 'raster',
          source: id,
          paint: { 'raster-opacity': index === frames.length - 1 ? 0.52 : 0 },
        })
      })
      setRadarFrames(frames)
      setRadarIndex(frames.length - 1)
      setRadarPlaying(true)
      setRadarLabel(
        t.radarLoop(
          formatRadarTime(frames[0].time, lang),
          formatRadarTime(frames[frames.length - 1].time, lang),
        ),
      )
    }

    void syncRadar()
    return () => {
      cancelled = true
    }
  }, [lang, radarOn, ready, t])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !ready || !radarOn || radarFrames.length === 0) return
    radarFrames.forEach((_, index) => {
      const id = `rainviewer-radar-${index}`
      if (map.getLayer(id)) {
        map.setPaintProperty(id, 'raster-opacity', index === radarIndex ? 0.52 : 0)
      }
    })
  }, [radarFrames, radarIndex, radarOn, ready])

  useEffect(() => {
    if (!radarOn || !radarPlaying || radarFrames.length < 2) return
    const timer = window.setInterval(() => {
      setRadarIndex((current) => (current + 1) % radarFrames.length)
    }, 700)
    return () => window.clearInterval(timer)
  }, [radarFrames.length, radarOn, radarPlaying])

  useEffect(() => {
    if (!radarOn) {
      setZoneWeather([])
      return
    }
    let cancelled = false
    void fetchZoneWeather().then((zones) => {
      if (!cancelled) setZoneWeather(zones)
    })
    return () => {
      cancelled = true
    }
  }, [radarOn])

  useEffect(() => {
    const map = mapRef.current
    climateMarkersRef.current.forEach((marker) => marker.remove())
    climateMarkersRef.current = []
    if (!map || !ready || !radarOn) return
    const activeMap = map

    function overlapArea(a: DOMRect, b: DOMRect) {
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
      return x * y
    }

    function resolveClimateMarkers() {
      const mapRect = activeMap.getContainer().getBoundingClientRect()
      const sidebar = document.querySelector('.app-shell.mode-explorar .sidebar')?.getBoundingClientRect()
      const obstacles = [...document.querySelectorAll('.photo-cluster, .photo-pin, .route-medal')].map((el) =>
        el.getBoundingClientRect(),
      )
      const placed: DOMRect[] = []
      const extras: Array<[number, number]> = [
        [0, -48],
        [0, 48],
        [-64, 0],
        [64, 0],
        [-52, -40],
        [52, -40],
        [-52, 40],
        [52, 40],
        [0, -78],
        [0, 78],
        [-88, -12],
        [88, -12],
        [0, -108],
        [0, 108],
        [-118, 0],
        [118, 0],
        [-96, -72],
        [96, -72],
        [-96, 72],
        [96, 72],
        [0, -138],
        [0, 138],
      ]
      for (const marker of climateMarkersRef.current) {
        const pill = marker.getElement()
        const preferred: [number, number] = [
          Number(pill.dataset.offsetX ?? 0),
          Number(pill.dataset.offsetY ?? 0),
        ]
        const tries = [preferred, ...extras]
        let chosen = preferred
        let bestScore = Number.POSITIVE_INFINITY
        for (const offset of tries) {
          marker.setOffset(offset)
          const rect = pill.getBoundingClientRect()
          const inMap =
            rect.left >= mapRect.left + 10 &&
            rect.right <= mapRect.right - 10 &&
            rect.top >= mapRect.top + 86 &&
            rect.bottom <= mapRect.bottom - 18
          const hitsSidebar = Boolean(sidebar && overlapArea(rect, sidebar) > 0)
          const obstacleOverlap = obstacles.reduce((sum, item) => sum + overlapArea(rect, item), 0)
          const pillOverlap = placed.reduce((sum, item) => sum + overlapArea(rect, item), 0)
          const score =
            (inMap ? 0 : 8000) +
            (hitsSidebar ? 6000 : 0) +
            obstacleOverlap * 12 +
            pillOverlap * 16 +
            Math.abs(offset[0] - preferred[0]) +
            Math.abs(offset[1] - preferred[1])
          if (score < bestScore) {
            bestScore = score
            chosen = offset
          }
          if (inMap && !hitsSidebar && obstacleOverlap === 0 && pillOverlap === 0) {
            chosen = offset
            break
          }
        }
        marker.setOffset(chosen)
        placed.push(pill.getBoundingClientRect())
      }
    }

    for (const zone of zoneWeather) {
      const pill = document.createElement('div')
      pill.className = 'climate-pill'
      pill.style.zIndex = '40'
      pill.dataset.offsetX = String(zone.offset[0])
      pill.dataset.offsetY = String(zone.offset[1])
      pill.textContent = `${zone.weather.temperatureF}°F · ${zone.name}`
      const marker = new Marker({ element: pill, anchor: 'center', offset: zone.offset })
        .setLngLat([zone.lng, zone.lat])
        .addTo(activeMap)
      climateMarkersRef.current.push(marker)
    }

    const frame = window.requestAnimationFrame(() => resolveClimateMarkers())
    const settle = window.setTimeout(() => resolveClimateMarkers(), 420)
    const onMove = () => resolveClimateMarkers()
    activeMap.on('moveend', onMove)
    activeMap.once('idle', onMove)
    return () => {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(settle)
      activeMap.off('moveend', onMove)
      activeMap.off('idle', onMove)
    }
  }, [radarOn, ready, zoneWeather, viewTick])

  const previewPhoto = previewFarm ? photos.get(previewFarm.id) : undefined
  const previewDrive = previewFarm
    ? origin
      ? driveMinutesBetween(origin, previewFarm)
      : driveMinutesFromSanJuan(previewFarm)
    : 0
  const previewUpdate = previewFarm ? latestFarmerUpdate(farmerUpdates, previewFarm.id) : null

  return (
    <div className={`farm-map${pickingLocation ? ' is-picking' : ''}${radarOn ? ' is-radar' : ''}${mapStyle === 'satellite' ? ' is-satellite' : ''}`}>
      <div ref={containerRef} className="farm-map-canvas" />
      <div className="map-style-switch" role="group" aria-label={t.mapStyleLabel}>
        <button
          type="button"
          className={mapStyle === 'satellite' ? 'is-on' : ''}
          aria-pressed={mapStyle === 'satellite'}
          onClick={() => setMapStyle('satellite')}
        >
          {t.mapSatellite}
        </button>
        <button
          type="button"
          className={mapStyle === 'relief' ? 'is-on' : ''}
          aria-pressed={mapStyle === 'relief'}
          onClick={() => setMapStyle('relief')}
        >
          {t.mapRelief}
        </button>
      </div>
      <div className="map-control-pill">
        <button type="button" onClick={() => zoomBy(1)} aria-label="+">
          +
        </button>
        <button type="button" onClick={() => zoomBy(-1)} aria-label="-">
          −
        </button>
        <button type="button" onClick={() => setTerrainOn((value) => !value)} aria-pressed={terrainOn}>
          {terrainOn ? t.view3d : t.view2d}
        </button>
        <button type="button" onClick={resetIsland}>
          {t.resetIsland}
        </button>
        <button
          type="button"
          className={radarOn ? 'is-on' : ''}
          aria-pressed={radarOn}
          onClick={() => {
            setRadarOn((value) => {
              const next = !value
              if (next) {
                const map = mapRef.current
                setPreviewId(null)
                map?.flyTo({
                  center: islandCenter(),
                  zoom: Math.max(7.6, islandZoom() - 0.7),
                  pitch: terrainOn ? islandPitch() : 0,
                  bearing: ISLAND_BEARING,
                  padding: window.innerWidth < 921 ? 24 : { top: 80, right: 40, bottom: 40, left: 400 },
                  duration: FLY_MS,
                })
              }
              return next
            })
          }}
        >
          {t.radarLive}
        </button>
      </div>
      {radarOn && radarLabel && (
        <div className="radar-hud">
          <button
            type="button"
            className="radar-play"
            onClick={() => setRadarPlaying((value) => !value)}
            aria-pressed={radarPlaying}
          >
            {radarPlaying ? t.radarPause : t.radarPlay}
          </button>
          <span>{radarLabel}</span>
        </div>
      )}
      {previewPescaderia && (
        <article className="map-preview-card glass-preview">
          <strong>{previewPescaderia.name}</strong>
          <span>
            {previewPescaderia.municipality} · {previewPescaderia.region}
          </span>
          <span>{lang === 'en' ? previewPescaderia.scheduleTextEn : previewPescaderia.scheduleText}</span>
          <div className="map-preview-actions">
            <button type="button" className="btn btn-maps" onClick={() => onSelectFarm(previewPescaderia.id)}>
              {t.viewPescaderiaFull}
            </button>
          </div>
        </article>
      )}
      {previewMarket && !previewPescaderia && (
        <article className="map-preview-card glass-preview">
          <strong>{lang === 'en' ? previewMarket.nameEn : previewMarket.name}</strong>
          <span>
            {previewMarket.municipality} · {marketStatus(previewMarket, lang).label}
          </span>
          <span>{marketSchedule(previewMarket, lang)}</span>
          <div className="map-preview-actions">
            <button type="button" className="btn btn-maps" onClick={() => onSelectFarm(previewMarket.id)}>
              {t.viewMarketFull}
            </button>
          </div>
        </article>
      )}
      {previewFarm && !previewMarket && !previewPescaderia && (
        <article className="map-preview-card glass-preview">
          {previewPhoto && <img src={previewPhoto.src} alt="" />}
          <strong>{previewFarm.name}</strong>
          <span>
            {previewFarm.municipality} · {origin ? t.fromYou(previewDrive) : t.fromSanJuan(previewDrive)}
          </span>
          <TelemetryBar farm={previewFarm} liveStatus={previewUpdate?.liveStatus} />
          <div className="map-preview-actions">
            <button type="button" className="btn btn-maps" onClick={() => onSelectFarm(previewFarm.id)}>
              {t.viewFarmFull}
            </button>
            <button type="button" className="btn btn-soft" onClick={() => onToggleRoute(previewFarm.id)}>
              {routeIds.includes(previewFarm.id) ? t.inMyRoute : t.addToRouteShort}
            </button>
          </div>
        </article>
      )}
    </div>
  )
}
