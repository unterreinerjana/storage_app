import {
  Scanner,
  type IDetectedBarcode,
  type IScannerError,
} from '@yudiel/react-qr-scanner'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { boxExists } from '../boxes/boxesApi'
import { normalizeBoxId } from '../../lib/normalizeBoxId'
import { describeCameraError } from './describeCameraError'

export function ScanPage() {
  const navigate = useNavigate()
  const [manualId, setManualId] = useState('')
  const [checking, setChecking] = useState(false)
  const [notFoundId, setNotFoundId] = useState<string | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)

  async function tryOpenBox(rawId: string) {
    const id = normalizeBoxId(rawId)
    if (!id) return

    setNotFoundId(null)
    setChecking(true)
    setPaused(true)
    try {
      const exists = await boxExists(id)
      if (exists) {
        navigate(`/kartons/${id}`)
        return
      }
      setNotFoundId(id)
    } finally {
      setChecking(false)
      setPaused(false)
    }
  }

  function handleScan(detectedCodes: IDetectedBarcode[]) {
    const rawValue = detectedCodes[0]?.rawValue
    if (!rawValue || checking) return
    void tryOpenBox(rawValue)
  }

  function handleCameraError(error: IScannerError) {
    setCameraError(describeCameraError(error))
  }

  async function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await tryOpenBox(manualId)
  }

  return (
    <main>
      <h1>QR-Code scannen</h1>

      {cameraError ? (
        <p role="alert">{cameraError}</p>
      ) : (
        <Scanner
          onScan={handleScan}
          onError={handleCameraError}
          formats={['qr_code']}
          constraints={{ facingMode: 'environment' }}
          components={{ finder: true, torch: true }}
          paused={paused}
        />
      )}

      {notFoundId && (
        <p role="alert">Kein Karton mit der ID „{notFoundId}“ gefunden.</p>
      )}

      <form onSubmit={handleManualSubmit}>
        <label htmlFor="manual-box-id">Karton-ID manuell eingeben</label>
        <br />
        <input
          id="manual-box-id"
          type="text"
          placeholder="z.B. KELLER-001"
          value={manualId}
          onChange={(event) => setManualId(event.target.value)}
        />
        <button type="submit" disabled={checking || manualId.trim() === ''}>
          {checking ? 'Suche…' : 'Karton öffnen'}
        </button>
      </form>
    </main>
  )
}
