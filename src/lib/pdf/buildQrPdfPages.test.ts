import { describe, expect, it } from 'vitest'
import { buildQrPdfPages, QR_PDF_ITEMS_PER_PAGE } from './buildQrPdfPages'

const rooms = [
  { id: 'room-keller', name: 'Keller' },
  { id: 'room-buero', name: 'Büro' },
]

describe('buildQrPdfPages', () => {
  it('liefert eine leere Seitenliste ohne Kartons', () => {
    expect(buildQrPdfPages([], rooms)).toEqual([])
  })

  it('sortiert nach Raumname, dann nach Karton-ID', () => {
    const boxes = [
      { id: 'KELLER-002', label: 'Werkzeug', roomId: 'room-keller' },
      { id: 'BUERO-001', label: 'Kabel', roomId: 'room-buero' },
      { id: 'KELLER-001', label: 'Deko', roomId: 'room-keller' },
    ]

    const [page] = buildQrPdfPages(boxes, rooms)

    expect(page.map((entry) => entry.boxId)).toEqual([
      'BUERO-001',
      'KELLER-001',
      'KELLER-002',
    ])
    expect(page[0]).toEqual({
      boxId: 'BUERO-001',
      boxLabel: 'Kabel',
      roomName: 'Büro',
    })
  })

  it('teilt in Seiten zu je QR_PDF_ITEMS_PER_PAGE Einträgen auf', () => {
    const boxes = Array.from({ length: QR_PDF_ITEMS_PER_PAGE + 1 }, (_, i) => ({
      id: `KELLER-${String(i).padStart(3, '0')}`,
      label: `Karton ${i}`,
      roomId: 'room-keller',
    }))

    const pages = buildQrPdfPages(boxes, rooms)

    expect(pages).toHaveLength(2)
    expect(pages[0]).toHaveLength(QR_PDF_ITEMS_PER_PAGE)
    expect(pages[1]).toHaveLength(1)
  })

  it('lässt den Raumnamen leer, wenn der Raum nicht (mehr) existiert', () => {
    const boxes = [{ id: 'KELLER-001', label: 'Deko', roomId: 'unbekannt' }]

    const [page] = buildQrPdfPages(boxes, rooms)

    expect(page[0].roomName).toBe('')
  })
})
