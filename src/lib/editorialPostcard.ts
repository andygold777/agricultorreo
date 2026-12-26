import type { Farm, Lang, PracticalTagId } from '../types'
import { PRACTICAL_TAGS } from './practicalTags'
import { projectPuertoRico, puertoRicoMunicipioPaths } from './pueblos'

export type PostcardTheme = 'cream' | 'night'

export interface PostcardInput {
  farm: Farm
  lang: Lang
  photoSrc?: string
  boughtToday?: string
  tags: PracticalTagId[]
  tagLabels: Record<PracticalTagId, string>
  visitedAt: string
  temperatureF?: number
  verified?: boolean
  lat?: number
  lng?: number
  theme?: PostcardTheme
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
): number {
  const words = text.split(/\s+/)
  let line = ''
  let cursor = y
  let lines = 0
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (ctx.measureText(next).width > maxWidth && line) {
      ctx.fillText(line, x, cursor)
      line = word
      cursor += lineHeight
      lines += 1
      if (lines >= maxLines - 1) break
    } else {
      line = next
    }
  }
  if (line) {
    ctx.fillText(line, x, cursor)
    cursor += lineHeight
  }
  return cursor
}

function palette(theme: PostcardTheme) {
  if (theme === 'night') {
    return {
      paper: '#121816',
      grain: 'rgba(217, 164, 65, 0.045)',
      frame: '#1c2622',
      frameLine: '#3a4a42',
      ink: '#F4EFE6',
      muted: '#B7C0B8',
      accent: '#E0B45A',
      chip: '#E08A68',
      stamp: '#E0B45A',
      stampInk: '#F0D48A',
      island: 'rgba(224, 180, 90, 0.28)',
      islandLine: '#E0B45A',
    }
  }
  return {
    paper: '#F3EBDD',
    grain: 'rgba(120, 92, 48, 0.04)',
    frame: '#E7DCC8',
    frameLine: '#CDB892',
    ink: '#14241C',
    muted: '#5E6B62',
    accent: '#B8862F',
    chip: '#C85A32',
    stamp: '#C4922A',
    stampInk: '#8A6418',
    island: 'rgba(184, 134, 47, 0.22)',
    islandLine: '#B8862F',
  }
}

function drawPaper(ctx: CanvasRenderingContext2D, theme: PostcardTheme) {
  const colors = palette(theme)
  ctx.fillStyle = colors.paper
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = colors.grain
  for (let y = 0; y < 1350; y += 6) {
    ctx.fillRect(0, y, 1080, 1)
  }
  for (let i = 0; i < 1800; i += 1) {
    const x = (i * 97) % 1080
    const y = (i * 53) % 1350
    ctx.fillRect(x, y, 1, 1)
  }
}

function drawStamp(ctx: CanvasRenderingContext2D, verified: boolean, theme: PostcardTheme) {
  const colors = palette(theme)
  const cx = 972
  const cy = 1196
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-0.16)
  ctx.beginPath()
  ctx.arc(0, 0, 78, 0, Math.PI * 2)
  ctx.strokeStyle = colors.stamp
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 66, 0, Math.PI * 2)
  ctx.strokeStyle = colors.stamp
  ctx.lineWidth = 1.4
  ctx.stroke()
  ctx.fillStyle = colors.stampInk
  ctx.textAlign = 'center'
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(verified ? 'VERIFICADO' : 'SELLADO', 0, -8)
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(verified ? 'EN EL TERRENO' : 'PR', 0, 12)
  ctx.restore()
  ctx.textAlign = 'left'
}

function drawIsland(
  ctx: CanvasRenderingContext2D,
  farmLat: number,
  farmLng: number,
  theme: PostcardTheme,
) {
  const colors = palette(theme)
  const width = 268
  const height = 148
  const originX = 612
  const originY = 1094
  const shapes = puertoRicoMunicipioPaths(width, height, 8)
  ctx.save()
  ctx.translate(originX, originY)
  ctx.fillStyle = colors.island
  ctx.strokeStyle = colors.islandLine
  ctx.lineWidth = 1.15
  ctx.lineJoin = 'round'
  for (const shape of shapes) {
    const path = new Path2D(shape.path)
    ctx.fill(path)
    ctx.stroke(path)
  }
  const pin = projectPuertoRico(farmLat, farmLng, width, height, 8)
  const glow = ctx.createRadialGradient(pin.x, pin.y, 1, pin.x, pin.y, 16)
  glow.addColorStop(0, 'rgba(240, 197, 106, 0.95)')
  glow.addColorStop(0.45, 'rgba(224, 180, 90, 0.38)')
  glow.addColorStop(1, 'rgba(224, 180, 90, 0)')
  ctx.beginPath()
  ctx.arc(pin.x, pin.y, 16, 0, Math.PI * 2)
  ctx.fillStyle = glow
  ctx.fill()
  ctx.beginPath()
  ctx.arc(pin.x, pin.y, 5.2, 0, Math.PI * 2)
  ctx.fillStyle = '#F0C56A'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(pin.x, pin.y, 5.2, 0, Math.PI * 2)
  ctx.strokeStyle = '#8A6418'
  ctx.lineWidth = 1.1
  ctx.stroke()
  ctx.restore()
}

export async function createEditorialPostcard(input: PostcardInput): Promise<Blob> {
  await document.fonts.ready
  const theme = input.theme ?? 'cream'
  const colors = palette(theme)
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')

  drawPaper(ctx, theme)

  const photoX = 56
  const photoY = 56
  const photoW = 968
  const photoH = 700
  ctx.fillStyle = colors.frame
  ctx.fillRect(photoX - 10, photoY - 10, photoW + 20, photoH + 20)
  ctx.strokeStyle = colors.frameLine
  ctx.lineWidth = 1.4
  ctx.strokeRect(photoX - 10, photoY - 10, photoW + 20, photoH + 20)

  const photo = input.photoSrc ? await loadImage(input.photoSrc) : null
  ctx.save()
  ctx.beginPath()
  ctx.rect(photoX, photoY, photoW, photoH)
  ctx.clip()
  if (photo) {
    const scale = Math.max(photoW / photo.width, photoH / photo.height)
    const width = photo.width * scale
    const height = photo.height * scale
    ctx.drawImage(photo, photoX + (photoW - width) / 2, photoY + (photoH - height) / 2, width, height)
  } else {
    ctx.fillStyle = '#14241C'
    ctx.fillRect(photoX, photoY, photoW, photoH)
  }
  ctx.restore()

  ctx.fillStyle = colors.ink
  ctx.font = '400 64px "Instrument Serif", Georgia, serif'
  wrapText(ctx, input.farm.name, 64, 838, 700, 70, 2)

  ctx.fillStyle = colors.muted
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(`${input.farm.municipality}, Puerto Rico`, 64, 932)

  const meta: string[] = []
  if (typeof input.temperatureF === 'number') meta.push(`${input.temperatureF}°F`)
  const lat = input.lat ?? input.farm.lat
  const lng = input.lng ?? input.farm.lng
  meta.push(`${lat.toFixed(4)}, ${lng.toFixed(4)}`)
  ctx.fillText(meta.join('   ·   '), 64, 970)

  if (input.boughtToday) {
    ctx.fillStyle = colors.ink
    ctx.font = '500 26px "Plus Jakarta Sans", sans-serif'
    wrapText(ctx, input.boughtToday, 64, 1018, 660, 34, 2)
  }

  const chips = PRACTICAL_TAGS.filter((tag) => input.tags.includes(tag)).map((tag) => input.tagLabels[tag])
  if (chips.length > 0) {
    ctx.fillStyle = colors.chip
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif'
    wrapText(ctx, chips.join('  ·  '), 64, 1094, 660, 28, 2)
  }

  const date = new Date(input.visitedAt).toLocaleDateString(input.lang === 'en' ? 'en-US' : 'es-PR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  ctx.fillStyle = colors.muted
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(date, 64, 1248)

  ctx.fillStyle = colors.accent
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif'
  ctx.fillText('AGRICULTORREO  ·  PUERTO RICO', 64, 1290)

  drawIsland(ctx, input.farm.lat, input.farm.lng, theme)
  drawStamp(ctx, Boolean(input.verified), theme)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('postcard')
  return blob
}

export function downloadEditorialPostcard(blob: Blob, farmName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${farmName.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-postal.png`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export async function shareEditorialPostcard(blob: Blob, farmName: string) {
  const file = new File([blob], `${farmName.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}-postal.png`, {
    type: 'image/png',
  })
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({
      files: [file],
      title: farmName,
      text: 'Agricultorreo · Puerto Rico',
    })
    return
  }
  downloadEditorialPostcard(blob, farmName)
}
