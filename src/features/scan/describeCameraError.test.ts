import type { IScannerError } from '@yudiel/react-qr-scanner'
import { describe, expect, it } from 'vitest'
import { describeCameraError } from './describeCameraError'

function error(kind: IScannerError['kind']): IScannerError {
  return { kind, message: 'test', cause: undefined }
}

describe('describeCameraError', () => {
  it('erklärt verweigerte Kamera-Berechtigung und verweist auf die manuelle Eingabe', () => {
    expect(describeCameraError(error('permission-denied'))).toMatch(
      /verweigert/,
    )
    expect(describeCameraError(error('permission-denied'))).toMatch(/manuell/)
  })

  it('erklärt eine fehlende Kamera', () => {
    expect(describeCameraError(error('no-camera'))).toMatch(/Keine Kamera/)
  })

  it('liefert für unbekannte Fehlerarten eine generische, aber hilfreiche Meldung', () => {
    expect(describeCameraError(error('unknown'))).toMatch(/manuell/)
  })
})
