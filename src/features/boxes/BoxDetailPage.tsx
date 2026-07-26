import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { generateBoxQrDataUrl } from '../../lib/qrcode/generateBoxQrDataUrl'
import { useRoom } from '../rooms/roomsApi'
import { useBox } from './boxesApi'

function useBoxQrCode(boxId: string | undefined) {
  const [result, setResult] = useState<{
    boxId: string
    dataUrl: string
  } | null>(null)

  useEffect(() => {
    if (!boxId) return

    let cancelled = false
    generateBoxQrDataUrl(boxId).then((dataUrl) => {
      if (!cancelled) setResult({ boxId, dataUrl })
    })

    return () => {
      cancelled = true
    }
  }, [boxId])

  // Verwirft ein Ergebnis, das noch für die vorherige boxId generiert wurde.
  if (!result || result.boxId !== boxId) return null
  return result.dataUrl
}

export function BoxDetailPage() {
  const { boxId } = useParams<{ boxId: string }>()
  const { data: box, isPending: boxPending, error: boxError } = useBox(boxId)
  const { data: room } = useRoom(box?.room_id)
  const qrDataUrl = useBoxQrCode(box?.id)

  return (
    <main>
      {boxPending && <p>Lädt…</p>}
      {boxError && <p role="alert">Karton konnte nicht geladen werden.</p>}

      {box && (
        <>
          <h1>{box.label}</h1>
          <p>
            ID: {box.id}
            <br />
            Raum: {room?.name ?? '…'}
            {box.location_detail && (
              <>
                <br />
                Position: {box.location_detail}
              </>
            )}
          </p>

          <div className="print-area">
            {qrDataUrl && (
              <>
                <img
                  src={qrDataUrl}
                  alt={`QR-Code für Karton ${box.id}`}
                  width={256}
                  height={256}
                />
                <p>{box.id}</p>
              </>
            )}
          </div>

          {qrDataUrl && (
            <p>
              <a href={qrDataUrl} download={`${box.id}.png`}>
                QR-Code herunterladen
              </a>{' '}
              ·{' '}
              <button type="button" onClick={() => window.print()}>
                Drucken
              </button>
            </p>
          )}

          <h2>Inhalt</h2>
          <p>Die Verwaltung der Gegenstände folgt in Kürze.</p>
        </>
      )}
    </main>
  )
}
