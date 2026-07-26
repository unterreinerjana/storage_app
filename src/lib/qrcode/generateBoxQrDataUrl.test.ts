import { describe, expect, it } from 'vitest'
import { generateBoxQrDataUrl } from './generateBoxQrDataUrl'

describe('generateBoxQrDataUrl', () => {
  it('liefert eine PNG-Data-URL', async () => {
    const dataUrl = await generateBoxQrDataUrl('KELLER-001')
    expect(dataUrl).toMatch(/^data:image\/png;base64,/)
  })

  it('erzeugt für unterschiedliche IDs unterschiedliche Bilder', async () => {
    const first = await generateBoxQrDataUrl('KELLER-001')
    const second = await generateBoxQrDataUrl('DACHBODEN-007')
    expect(first).not.toBe(second)
  })
})
