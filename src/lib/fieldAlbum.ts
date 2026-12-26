import type { FieldAlbumItem } from '../types'

const ALBUM_KEY = 'agricultorreo-field-album'

export function loadFieldAlbum(): FieldAlbumItem[] {
  try {
    const raw = localStorage.getItem(ALBUM_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as FieldAlbumItem[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) => item && typeof item.id === 'string' && typeof item.imageDataUrl === 'string',
    )
  } catch {
    return []
  }
}

export function saveFieldAlbumItem(item: FieldAlbumItem): FieldAlbumItem[] {
  const next = [item, ...loadFieldAlbum().filter((entry) => entry.id !== item.id)].slice(0, 16)
  try {
    localStorage.setItem(ALBUM_KEY, JSON.stringify(next))
  } catch {
    const trimmed = next.slice(0, 8)
    localStorage.setItem(ALBUM_KEY, JSON.stringify(trimmed))
    return trimmed
  }
  return next
}

export async function blobToJpegDataUrl(blob: Blob, quality = 0.82): Promise<string> {
  const bitmap = await createImageBitmap(blob)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('canvas')
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', quality)
}
