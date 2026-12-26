import { useEffect, useState } from 'react'
import { loadFieldAlbum } from '../lib/fieldAlbum'
import { useI18n } from '../lib/i18n'
import type { FieldAlbumItem } from '../types'

export function FieldAlbum({ onOpenFarm }: { onOpenFarm: (id: string) => void }) {
  const { t } = useI18n()
  const [items, setItems] = useState<FieldAlbumItem[]>(() => loadFieldAlbum())

  useEffect(() => {
    setItems(loadFieldAlbum())
  }, [])

  return (
    <section className="field-album">
      <h2>{t.fieldAlbum}</h2>
      {items.length === 0 ? (
        <p className="empty-list">{t.fieldAlbumEmpty}</p>
      ) : (
        <div className="field-album-grid">
          {items.map((item) => (
            <button key={item.id} type="button" onClick={() => onOpenFarm(item.farmId)}>
              <img src={item.imageDataUrl} alt={item.farmName} />
              <strong>{item.farmName}</strong>
              <small>{item.municipality}</small>
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
