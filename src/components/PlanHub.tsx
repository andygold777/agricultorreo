import type { CommunityEvent, Farm, ShoppingItem, UserOrigin } from '../types'
import type { PlanTab } from '../types'
import type { SeasonItemId } from '../lib/season'
import { useI18n } from '../lib/i18n'
import { DayPlannerModal } from './DayPlannerModal'
import { RoutePanel } from './RoutePanel'
import { WeekendView } from './WeekendView'

interface PlanHubProps {
  tab: PlanTab
  onTab: (tab: PlanTab) => void
  farms: Farm[]
  routeFarms: Farm[]
  origin: UserOrigin | null
  events: CommunityEvent[]
  apiOnline: boolean
  routeIds: string[]
  shoppingItems: ShoppingItem[]
  startFromCurrentLocation: boolean
  shareMessage: string
  storyPreviewUrl: string
  optimizeMessage: string
  seasonFilter: SeasonItemId | 'all' | null
  onSeasonPick: (item: SeasonItemId | 'all' | null) => void
  onOpenFarm: (id: string) => void
  onToggleRoute: (id: string) => void
  onNeedGps: () => void
  onLoadRoute: (ids: string[], slug?: string) => void
  onSharePlan: (slug: string, farmIds: string[], title: string) => void
  onMove: (index: number, direction: -1 | 1) => void
  onRemove: (id: string) => void
  onOptimize: () => void
  onClear: () => void
  onToggleStart: (value: boolean) => void
  onShare: () => void
  onShareStory: () => void
  onAddStop: (id: string, insertIndex: number) => void
  onToggleShoppingItem: (id: string) => void
  onAddShoppingItem: (label: string) => void
  onRemoveShoppingItem: (id: string) => void
  onPublishEvent: (input: {
    title: string
    farmId: string
    farmName: string
    municipality: string
    whenLabel: string
    message: string
    whatsapp: string
  }) => Promise<void>
  onSeeMap: () => void
}

export function PlanHub({
  tab,
  onTab,
  farms,
  routeFarms,
  origin,
  events,
  apiOnline,
  routeIds,
  shoppingItems,
  startFromCurrentLocation,
  shareMessage,
  storyPreviewUrl,
  optimizeMessage,
  seasonFilter,
  onSeasonPick,
  onOpenFarm,
  onToggleRoute,
  onNeedGps,
  onLoadRoute,
  onSharePlan,
  onMove,
  onRemove,
  onOptimize,
  onClear,
  onToggleStart,
  onShare,
  onShareStory,
  onAddStop,
  onToggleShoppingItem,
  onAddShoppingItem,
  onRemoveShoppingItem,
  onPublishEvent,
  onSeeMap,
}: PlanHubProps) {
  const { t } = useI18n()
  const tabs: { id: PlanTab; label: string }[] = [
    { id: 'chinchorreo', label: t.planTabRoute },
    { id: 'dia', label: t.planTabDay },
    { id: 'finde', label: t.planTabWeekend },
  ]

  return (
    <section className="hub-page">
      <div className="hub-pills" role="tablist" aria-label={t.modePlan}>
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            className={`hub-pill${tab === item.id ? ' is-on' : ''}`}
            aria-selected={tab === item.id}
            onClick={() => onTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'chinchorreo' && (
        <RoutePanel
          embedded
          farms={routeFarms}
          allFarms={farms}
          origin={origin}
          shoppingItems={shoppingItems}
          startFromCurrentLocation={startFromCurrentLocation}
          shareMessage={shareMessage}
          storyPreviewUrl={storyPreviewUrl}
          optimizeMessage={optimizeMessage}
          onClose={() => undefined}
          onMove={onMove}
          onRemove={onRemove}
          onOptimize={onOptimize}
          onClear={onClear}
          onAddStop={onAddStop}
          onGenerate={onLoadRoute}
          onPlanDay={() => onTab('dia')}
          onToggleStart={onToggleStart}
          onShare={onShare}
          onShareStory={onShareStory}
          onOpenFarm={onOpenFarm}
          onToggleShoppingItem={onToggleShoppingItem}
          onAddShoppingItem={onAddShoppingItem}
          onRemoveShoppingItem={onRemoveShoppingItem}
          onSeeMap={onSeeMap}
        />
      )}

      {tab === 'dia' && (
        <DayPlannerModal
          embedded
          farms={farms}
          origin={origin}
          onClose={() => onTab('chinchorreo')}
          onNeedGps={onNeedGps}
          onLoadRoute={onLoadRoute}
        />
      )}

      {tab === 'finde' && (
        <WeekendView
          farms={farms}
          events={events}
          apiOnline={apiOnline}
          routeIds={routeIds}
          onOpenFarm={onOpenFarm}
          onToggleRoute={onToggleRoute}
          seasonFilter={seasonFilter}
          onSeasonPick={onSeasonPick}
          onPublish={onPublishEvent}
          onLoadCollection={onLoadRoute}
          onSharePlan={onSharePlan}
        />
      )}
    </section>
  )
}
