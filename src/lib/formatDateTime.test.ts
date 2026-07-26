import { describe, expect, it } from 'vitest'
import { formatDateTime } from './formatDateTime'

describe('formatDateTime', () => {
  it('formatiert Datum und Uhrzeit im deutschen Format', () => {
    const formatted = formatDateTime('2026-07-26T14:30:00Z')
    expect(formatted).toContain('2026')
    expect(formatted).toContain('26.07')
  })
})
