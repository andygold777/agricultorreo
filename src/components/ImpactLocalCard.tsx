import { useMemo } from 'react'
import type { Farm, PassportCheckIn } from '../types'
import { loadRouteLog } from '../lib/impact'
import { useI18n } from '../lib/i18n'
import { PR_PUEBLO_COUNT } from '../lib/pueblos'

interface ImpactLocalCardProps {
  farms: Farm[]
  checkIns: PassportCheckIn[]
  onSupport: () => void
}

export function ImpactLocalCard({ farms, checkIns, onSupport }: ImpactLocalCardProps) {
  const { t } = useI18n()
  const farmsSupported = useMemo(() => new Set(checkIns.map((item) => item.farmId)).size, [checkIns])
  const townsActivated = useMemo(() => {
    const towns = new Set(checkIns.map((item) => item.municipality).filter(Boolean))
    return towns.size
  }, [checkIns])
  const routesAndCheckins = checkIns.length + loadRouteLog()

  return (
    <section className="impact-card" aria-labelledby="impact-local-title">
      <p className="eyebrow">{t.impactEyebrow}</p>
      <h2 id="impact-local-title">{t.impactTitle}</h2>
      <p className="impact-lead">{t.impactLead}</p>
      <div className="impact-stats">
        <div>
          <strong>{farmsSupported}</strong>
          <span>{t.impactFarmsSupported}</span>
        </div>
        <div>
          <strong>
            {townsActivated}/{PR_PUEBLO_COUNT}
          </strong>
          <span>{t.impactTownsActivated}</span>
        </div>
        <div>
          <strong>{routesAndCheckins}</strong>
          <span>{t.impactRoutes}</span>
        </div>
      </div>
      <p className="farm-place">{t.impactCatalog(farms.length)}</p>
      <button type="button" className="btn btn-maps" onClick={onSupport}>
        {t.impactCta}
      </button>
    </section>
  )
}
