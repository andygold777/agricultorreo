import type { CommunityCheckIn } from '../types'
import { relativeVisitTime } from '../lib/communityCheckins'
import { useI18n } from '../lib/i18n'
import { PRACTICAL_TAG_ICONS } from '../lib/practicalTags'
import { Icon } from './icons'
import { practicalTagLabel } from './PracticalBadges'

export function RecentCheckins({ checkIns }: { checkIns: CommunityCheckIn[] }) {
  const { lang, t } = useI18n()
  return (
    <section className="recent-visits">
      <h3>{t.recentVisits}</h3>
      {checkIns.length === 0 ? (
        <p className="note">{t.recentVisitsEmpty}</p>
      ) : (
        <ul>
          {checkIns.slice(0, 5).map((item) => (
            <li key={item.id}>
              {item.photoDataUrl ? <img src={item.photoDataUrl} alt="" /> : <span className="recent-visit-fallback" />}
              <div>
                <strong>{item.visitorName || t.community}</strong>
                <small>{relativeVisitTime(item.createdAt, lang)}</small>
                {item.boughtToday && <p>{item.boughtToday}</p>}
                {item.roadTip && <em>{item.roadTip}</em>}
                {item.tags.length > 0 && (
                  <div className="practical-badges">
                    {item.tags.map((tag) => (
                      <span key={tag} className="practical-badge">
                        <Icon icon={PRACTICAL_TAG_ICONS[tag]} size={12} />
                        {practicalTagLabel(tag, t)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
