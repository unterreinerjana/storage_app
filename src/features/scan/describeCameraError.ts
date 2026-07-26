import type { IScannerError } from '@yudiel/react-qr-scanner'

const HINT = 'Bitte die Karton-ID unten manuell eingeben.'

export function describeCameraError(error: IScannerError): string {
  switch (error.kind) {
    case 'permission-denied':
      return `Kamera-Zugriff wurde verweigert. ${HINT}`
    case 'no-camera':
      return `Keine Kamera gefunden. ${HINT}`
    case 'in-use':
      return `Kamera wird bereits von einer anderen App verwendet. ${HINT}`
    case 'insecure-context':
      return `Kamera benötigt eine sichere Verbindung (HTTPS). ${HINT}`
    case 'unsupported':
      return `Dieses Gerät unterstützt den Kamera-Scan nicht. ${HINT}`
    default:
      return `Kamera konnte nicht gestartet werden. ${HINT}`
  }
}
