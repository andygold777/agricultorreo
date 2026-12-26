import { useRef } from 'react'
import { Camera } from 'lucide-react'
import { compressCheckInPhoto } from '../lib/checkinPhoto'
import { useI18n } from '../lib/i18n'
import { Icon } from './icons'

interface CameraDropzoneProps {
  photoDataUrl: string
  hint?: string
  onChange: (value: string) => void
}

export function CameraDropzone({ photoDataUrl, hint, onChange }: CameraDropzoneProps) {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    const compressed = await compressCheckInPhoto(file)
    onChange(compressed)
  }

  return (
    <div className="camera-dropzone">
      <input
        ref={inputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />
      {photoDataUrl ? (
        <div className="camera-preview-frame">
          <img src={photoDataUrl} alt="" />
          <div className="camera-preview-actions">
            <button type="button" className="btn btn-soft" onClick={() => inputRef.current?.click()}>
              {t.cameraChange}
            </button>
            <button type="button" className="btn btn-soft" onClick={() => onChange('')}>
              {t.cameraRemove}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="camera-dropzone-btn" onClick={() => inputRef.current?.click()}>
          <Icon icon={Camera} size={22} />
          <strong>{t.cameraDrop}</strong>
          <small>{hint ?? t.checkInPhotoHint}</small>
        </button>
      )}
    </div>
  )
}
