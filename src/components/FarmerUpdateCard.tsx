import type { FarmerUpdate } from '../types'
import { useI18n } from '../lib/i18n'

export function harvestLabel(
  id: string,
  t: {
    harvestCafe: string
    harvestGandules: string
    harvestParcha: string
    harvestPlatano: string
    harvestAguacate: string
    harvestMiel: string
    harvestQueso: string
    harvestRecao: string
    harvestFlores: string
    harvestCalabaza: string
    harvestCitricos: string
  },
): string {
  return (
    {
      cafe: t.harvestCafe,
      gandules: t.harvestGandules,
      parcha: t.harvestParcha,
      platano: t.harvestPlatano,
      aguacate: t.harvestAguacate,
      miel: t.harvestMiel,
      queso: t.harvestQueso,
      recao: t.harvestRecao,
      flores: t.harvestFlores,
      calabaza: t.harvestCalabaza,
      citricos: t.harvestCitricos,
    }[id] ?? id
  )
}

export function farmerActivityLabel(
  id: string,
  t: {
    farmerActWalk: string
    farmerActAnimals: string
    farmerActHarvest: string
    farmerActLunch: string
    farmerActTractor: string
    farmerActFlowers: string
    farmerActEvent: string
  },
): string {
  return (
    {
      walk: t.farmerActWalk,
      animals: t.farmerActAnimals,
      harvest: t.farmerActHarvest,
      lunch: t.farmerActLunch,
      tractor: t.farmerActTractor,
      flowers: t.farmerActFlowers,
      event: t.farmerActEvent,
    }[id] ?? id
  )
}

export function FarmerUpdateCard({ update }: { update: FarmerUpdate }) {
  const { t } = useI18n()
  const statusLabel =
    update.liveStatus === 'open'
      ? t.farmerStatusOpen
      : update.liveStatus === 'closed'
        ? t.farmerStatusClosed
        : t.farmerStatusNormal

  return (
    <section className="farmer-update-card">
      <p className="eyebrow">{t.farmerUpdated}</p>
      <strong>{statusLabel}</strong>
      {(update.harvests.length > 0 || update.customHarvest) && (
        <div className="tag-row">
          {update.harvests.map((item) => (
            <span key={item} className="experience-pill">
              {harvestLabel(item, t)}
            </span>
          ))}
        </div>
      )}
      {update.customHarvest && <p>{update.customHarvest}</p>}
      {update.activities.length > 0 && (
        <div className="tag-row">
          {update.activities.map((item) => (
            <span key={item} className="size-chip">
              {farmerActivityLabel(item, t)}
            </span>
          ))}
        </div>
      )}
      {update.notice && <em>{update.notice}</em>}
      {update.surplusThisWeek && (
        <p>
          {update.surplusNote || ''}
          {update.surplusPriceNote ? ` · ${update.surplusPriceNote}` : ''}
        </p>
      )}
      {update.photoDataUrl && <img src={update.photoDataUrl} alt="" />}
    </section>
  )
}
