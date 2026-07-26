import { describe, expect, it } from 'vitest'
import { suggestRoomCode } from './roomCode'

describe('suggestRoomCode', () => {
  it('lässt einfache Namen unverändert (nur Großschreibung)', () => {
    expect(suggestRoomCode('Keller')).toBe('KELLER')
  })

  it('transliteriert deutsche Umlaute und scharfes S', () => {
    expect(suggestRoomCode('Büro')).toBe('BUERO')
    expect(suggestRoomCode('Straße')).toBe('STRASSE')
  })

  it('entfernt Leerzeichen und Satzzeichen', () => {
    expect(suggestRoomCode('Kinderzimmer oben')).toBe('KINDERZIMMEROBEN')
    expect(suggestRoomCode('Café-Ecke')).toBe('CAFEECKE')
  })

  it('liefert einen leeren String für einen leeren Namen', () => {
    expect(suggestRoomCode('')).toBe('')
  })
})
