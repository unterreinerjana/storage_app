import { describe, expect, it } from 'vitest'
import { normalizeBoxId } from './normalizeBoxId'

describe('normalizeBoxId', () => {
  it('schreibt in Großbuchstaben um', () => {
    expect(normalizeBoxId('keller-001')).toBe('KELLER-001')
  })

  it('entfernt umgebende Leerzeichen', () => {
    expect(normalizeBoxId('  KELLER-001  ')).toBe('KELLER-001')
  })

  it('lässt bereits normalisierte IDs unverändert', () => {
    expect(normalizeBoxId('DACHBODEN-007')).toBe('DACHBODEN-007')
  })
})
