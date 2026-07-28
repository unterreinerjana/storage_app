import { useState } from 'react'
import { generateQrPdf } from '../../lib/pdf/generateQrPdf'
import { useRooms } from '../rooms/roomsApi'
import { useBoxes } from './boxesApi'

export function QrExportPage() {
  const { data: boxes, isPending: boxesPending } = useBoxes()
  const { data: rooms, isPending: roomsPending } = useRooms()
  const [generating, setGenerating] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleGenerate() {
    if (!boxes || !rooms) return
    setGenerating(true)
    setErrorMessage(null)
    try {
      const appUrl = window.location.origin + window.location.pathname
      const doc = await generateQrPdf(
        boxes.map((box) => ({ id: box.id, label: box.label, roomId: box.room_id })),
        rooms,
        appUrl,
      )
      doc.save('kartons-qr-codes.pdf')
    } catch {
      setErrorMessage('PDF konnte nicht erstellt werden.')
    } finally {
      setGenerating(false)
    }
  }

  const isLoading = boxesPending || roomsPending

  return (
    <main>
      <h1>Alle QR-Codes als PDF</h1>
      <p>
        Erstellt ein DIN-A4-PDF mit einem Etikett je Karton zum Ausdrucken und
        Aufkleben: Karton-QR-Code, Bezeichnung und Raum sowie ein QR-Code zur
        App, alle drei auf demselben Etikett.
      </p>

      {isLoading && <p>Lädt…</p>}

      {!isLoading && boxes && boxes.length === 0 && (
        <p>Noch keine Kartons angelegt.</p>
      )}

      {!isLoading && boxes && boxes.length > 0 && (
        <button type="button" onClick={handleGenerate} disabled={generating}>
          {generating ? 'PDF wird erstellt…' : 'PDF erstellen'}
        </button>
      )}

      {errorMessage && <p role="alert">{errorMessage}</p>}
    </main>
  )
}
