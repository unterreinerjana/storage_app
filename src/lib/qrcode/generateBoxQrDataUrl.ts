import QRCode from 'qrcode'

// QR-Inhalt ist ausschließlich die Karton-ID (kein JSON, keine URL).
export function generateBoxQrDataUrl(boxId: string): Promise<string> {
  return QRCode.toDataURL(boxId, { margin: 2, width: 512 })
}
