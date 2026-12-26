import type { Farm, FarmerLiveStatus } from '../types'
import { useI18n } from '../lib/i18n'
import { farmOpenStatus, openStatusLabel } from '../utils/openStatus'

export function OpenStatusPill({ farm, liveStatus }: { farm: Farm; liveStatus?: FarmerLiveStatus | null }) {
  const { lang } = useI18n()
  const status = farmOpenStatus(farm, new Date(), liveStatus)
  return (
    <div className={`open-status is-${status.kind}`}>
      <i aria-hidden="true" />
      <strong>{openStatusLabel(status.kind, lang)}</strong>
      {status.hours && <span>{status.hours}</span>}
    </div>
  )
}
