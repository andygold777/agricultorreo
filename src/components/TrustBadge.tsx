import type { TrustView } from '../lib/liveSignals'
import { trustLabel } from '../lib/liveSignals'
import { useI18n } from '../lib/i18n'

export function TrustBadge({ view }: { view: TrustView }) {
  const { lang } = useI18n()
  return <span className={`trust-badge is-${view.kind}`}>{trustLabel(view, lang)}</span>
}
