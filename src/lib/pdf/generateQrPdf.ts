import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { generateBoxQrDataUrl } from '../qrcode/generateBoxQrDataUrl'
import {
  buildQrPdfPages,
  type QrPdfBoxInput,
  type QrPdfEntry,
  type QrPdfRoomInput,
} from './buildQrPdfPages'

const PAGE_WIDTH_MM = 210
const PAGE_HEIGHT_MM = 297
const MARGIN_MM = 8
const LABEL_COLUMNS = 3
const LABEL_HEIGHT_MM = 40
const QR_SIZE_MM = 18
const PADDING_MM = 2

const USABLE_WIDTH_MM = PAGE_WIDTH_MM - 2 * MARGIN_MM
const USABLE_HEIGHT_MM = PAGE_HEIGHT_MM - 2 * MARGIN_MM
const LABEL_WIDTH_MM = USABLE_WIDTH_MM / LABEL_COLUMNS
const LABEL_ROWS_PER_PAGE = Math.floor(USABLE_HEIGHT_MM / LABEL_HEIGHT_MM)
const LABELS_PER_PAGE = LABEL_COLUMNS * LABEL_ROWS_PER_PAGE

// Ein Etikett: Karton-QR links, Bezeichnung + Ort mittig, App-QR rechts -
// eigenständig ausschneidbar, jedes Etikett führt sowohl zum Karton als auch
// zurück zur App.
function drawLabel(
  doc: jsPDF,
  x: number,
  y: number,
  entry: QrPdfEntry,
  boxQrDataUrl: string | undefined,
  appQrDataUrl: string,
) {
  doc.setDrawColor(150)
  doc.rect(x, y, LABEL_WIDTH_MM, LABEL_HEIGHT_MM)

  const qrY = y + (LABEL_HEIGHT_MM - QR_SIZE_MM) / 2

  if (boxQrDataUrl) {
    doc.addImage(
      boxQrDataUrl,
      'PNG',
      x + PADDING_MM,
      qrY,
      QR_SIZE_MM,
      QR_SIZE_MM,
    )
  }
  doc.addImage(
    appQrDataUrl,
    'PNG',
    x + LABEL_WIDTH_MM - PADDING_MM - QR_SIZE_MM,
    qrY,
    QR_SIZE_MM,
    QR_SIZE_MM,
  )

  const textX = x + PADDING_MM + QR_SIZE_MM + PADDING_MM
  const textWidth = LABEL_WIDTH_MM - 2 * (PADDING_MM + QR_SIZE_MM + PADDING_MM)
  const textCenterX = textX + textWidth / 2
  const textCenterY = y + LABEL_HEIGHT_MM / 2

  doc.setFontSize(9)
  doc.text(entry.boxLabel, textCenterX, textCenterY - 3, {
    align: 'center',
    maxWidth: textWidth,
  })
  doc.setFontSize(7)
  doc.text(entry.roomName, textCenterX, textCenterY + 4, {
    align: 'center',
    maxWidth: textWidth,
  })
  doc.text(entry.boxId, textCenterX, textCenterY + 9, {
    align: 'center',
    maxWidth: textWidth,
  })
}

function addLabelsPage(
  doc: jsPDF,
  page: QrPdfEntry[],
  qrDataUrlByBoxId: Map<string, string>,
  appQrDataUrl: string,
) {
  page.forEach((entry, index) => {
    const col = index % LABEL_COLUMNS
    const row = Math.floor(index / LABEL_COLUMNS)
    const x = MARGIN_MM + col * LABEL_WIDTH_MM
    const y = MARGIN_MM + row * LABEL_HEIGHT_MM
    drawLabel(doc, x, y, entry, qrDataUrlByBoxId.get(entry.boxId), appQrDataUrl)
  })
}

// Erzeugt ein DIN-A4-PDF mit einem Etikett je Karton (3 Etiketten pro Zeile,
// so viele Zeilen wie auf die Seite passen): Karton-QR, Bezeichnung/Ort und
// ein QR-Code zur App selbst, alle drei auf demselben Etikett zum Ausdrucken
// und Aufkleben.
export async function generateQrPdf(
  boxes: QrPdfBoxInput[],
  rooms: QrPdfRoomInput[],
  appUrl: string,
): Promise<jsPDF> {
  const pages = buildQrPdfPages(boxes, rooms, LABELS_PER_PAGE)

  const qrDataUrlByBoxId = new Map(
    await Promise.all(
      boxes.map(
        async (box) => [box.id, await generateBoxQrDataUrl(box.id)] as const,
      ),
    ),
  )
  const appQrDataUrl = await QRCode.toDataURL(appUrl, { margin: 2, width: 512 })

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })

  if (pages.length === 0) {
    doc.text('Keine Kartons vorhanden.', MARGIN_MM, MARGIN_MM + 10)
  } else {
    pages.forEach((page, pageIndex) => {
      if (pageIndex > 0) doc.addPage()
      addLabelsPage(doc, page, qrDataUrlByBoxId, appQrDataUrl)
    })
  }

  return doc
}
