import { useState } from 'react'
import { Sprout } from 'lucide-react'
import type { Farm } from '../types'
import { farmPhoto, type FarmPhotoInfo } from '../lib/farmPhotos'

interface FarmPhotoProps {
  farm: Farm
  variant: 'card' | 'detail' | 'weekend'
  photo?: FarmPhotoInfo
}

export function FarmPhoto({ farm, variant, photo }: FarmPhotoProps) {
  const resolved = photo ?? farmPhoto(farm)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')

  function markReady(img: HTMLImageElement | null) {
    if (!img) return
    if (img.complete) setStatus(img.naturalWidth > 0 ? 'ready' : 'fallback')
  }

  return (
    <div className={`farm-photo farm-photo-${variant} is-${status}`} aria-hidden="true">
      <div className="farm-photo-fallback">
        <Sprout size={22} strokeWidth={1.5} aria-hidden="true" />
      </div>
      {status !== 'fallback' && (
        <img
          key={resolved.src}
          ref={markReady}
          src={resolved.src}
          alt=""
          data-photo-id={resolved.photoId}
          data-photo-theme={resolved.theme}
          loading={variant === 'weekend' ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={(event) => {
            if (event.currentTarget.naturalWidth > 0) setStatus('ready')
            else setStatus('fallback')
          }}
          onError={() => setStatus('fallback')}
        />
      )}
    </div>
  )
}
