import type {
  CommunityCheckIn,
  CommunityTab,
  Farm,
  FarmerUpdate,
  HarvestUpdate,
  PassportCheckIn,
} from '../types'
import { relativeVisitTime } from '../lib/communityCheckins'
import { useI18n } from '../lib/i18n'
import { FieldAlbum } from './FieldAlbum'
import { ImpactLocalCard } from './ImpactLocalCard'
import { LiveHarvestModal } from './LiveHarvestModal'
import { PueblosView } from './PueblosView'

interface CommunityHubProps {
  tab: CommunityTab
  onTab: (tab: CommunityTab) => void
  farms: Farm[]
  checkIns: PassportCheckIn[]
  harvestUpdates: HarvestUpdate[]
  farmerUpdates: FarmerUpdate[]
  recentCheckIns: CommunityCheckIn[]
  apiOnline: boolean
  onOpenFarm: (id: string) => void
  onSelectTown: (name: string) => void
  onAddFarmTown: (name: string) => void
  onPublishHarvest: (input: {
    farmId: string
    farmName: string
    municipality: string
    message: string
    deal: string
    whatsapp: string
  }) => Promise<void>
  onOpenFarmerPortal: () => void
  onSupportLocal: () => void
}

export function CommunityHub({
  tab,
  onTab,
  farms,
  checkIns,
  harvestUpdates,
  farmerUpdates,
  recentCheckIns,
  apiOnline,
  onOpenFarm,
  onSelectTown,
  onAddFarmTown,
  onPublishHarvest,
  onOpenFarmerPortal,
  onSupportLocal,
}: CommunityHubProps) {
  const { lang, t } = useI18n()
  const tabs: { id: CommunityTab; label: string }[] = [
    { id: 'pueblos', label: t.communityTabTowns },
    { id: 'album', label: t.communityTabAlbum },
    { id: 'vivo', label: t.communityTabLive },
  ]

  return (
    <section className="hub-page">
      <div className="hub-pills" role="tablist" aria-label={t.modeCommunity}>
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

      {tab === 'pueblos' && (
        <>
          <ImpactLocalCard farms={farms} checkIns={checkIns} onSupport={onSupportLocal} />
          <PueblosView
            farms={farms}
            checkIns={checkIns}
            onOpenFarm={onOpenFarm}
            onSelectTown={onSelectTown}
            onAddFarmTown={onAddFarmTown}
          />
        </>
      )}

      {tab === 'album' && (
        <section className="mode-page">
          <FieldAlbum onOpenFarm={onOpenFarm} />
        </section>
      )}

      {tab === 'vivo' && (
        <>
          <LiveHarvestModal
            embedded
            updates={harvestUpdates}
            farms={farms}
            apiOnline={apiOnline}
            onClose={() => onTab('pueblos')}
            onOpenFarm={onOpenFarm}
            onPublish={onPublishHarvest}
            farmerUpdates={farmerUpdates}
            onOpenFarmerPortal={onOpenFarmerPortal}
          />
          <section className="mode-page community-recent">
            <h2>{t.communityRecent}</h2>
            {recentCheckIns.length === 0 ? (
              <p className="empty-list">{t.recentVisitsEmpty}</p>
            ) : (
              <ul className="community-recent-list">
                {recentCheckIns.slice(0, 8).map((item) => {
                  const farm = farms.find((entry) => entry.id === item.farmId)
                  return (
                    <li key={item.id}>
                      <button type="button" onClick={() => onOpenFarm(item.farmId)}>
                        {item.photoDataUrl && <img src={item.photoDataUrl} alt="" />}
                        <span>
                          <strong>{farm?.name ?? item.farmId}</strong>
                          <small>
                            {item.visitorName || t.community} · {relativeVisitTime(item.createdAt, lang)}
                          </small>
                          {item.boughtToday && <em>{item.boughtToday}</em>}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  )
}
