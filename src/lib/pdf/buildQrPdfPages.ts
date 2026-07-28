export interface QrPdfBoxInput {
  id: string
  label: string
  roomId: string
}

export interface QrPdfRoomInput {
  id: string
  name: string
}

export interface QrPdfEntry {
  boxId: string
  boxLabel: string
  roomName: string
}

// Standardwert, falls kein konkretes Seitenlayout übergeben wird (siehe
// generateQrPdf.ts für das tatsächlich verwendete Etiketten-Raster).
export const QR_PDF_ITEMS_PER_PAGE = 12

// Gruppiert/sortiert Kartons nach Raumname, dann Karton-ID, und teilt sie in
// Seiten zu je itemsPerPage Einträgen auf. Reine Berechnung, keine
// PDF-/DOM-Abhängigkeit, damit sich das Seitenlayout isoliert testen lässt.
export function buildQrPdfPages(
  boxes: QrPdfBoxInput[],
  rooms: QrPdfRoomInput[],
  itemsPerPage: number = QR_PDF_ITEMS_PER_PAGE,
): QrPdfEntry[][] {
  const roomNameById = new Map(rooms.map((room) => [room.id, room.name]))

  const entries: QrPdfEntry[] = boxes
    .map((box) => ({
      boxId: box.id,
      boxLabel: box.label,
      roomName: roomNameById.get(box.roomId) ?? '',
    }))
    .sort((a, b) => {
      const roomCompare = a.roomName.localeCompare(b.roomName, 'de')
      if (roomCompare !== 0) return roomCompare
      return a.boxId.localeCompare(b.boxId, 'de')
    })

  const pages: QrPdfEntry[][] = []
  for (let i = 0; i < entries.length; i += itemsPerPage) {
    pages.push(entries.slice(i, i + itemsPerPage))
  }
  return pages
}
