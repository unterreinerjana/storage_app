import { describe, expect, it } from 'vitest'
import { describeInventoryEvent } from './describeInventoryEvent'

describe('describeInventoryEvent', () => {
  it('beschreibt eine Einlagerung mit Menge', () => {
    expect(describeInventoryEvent('added', 3)).toBe('3 eingelagert')
  })

  it('beschreibt eine Entnahme mit positiver Menge, obwohl der Delta negativ ist', () => {
    expect(describeInventoryEvent('removed', -2)).toBe('2 entnommen')
  })

  it('beschreibt eine Korrektur mit Vorzeichen', () => {
    expect(describeInventoryEvent('corrected', 5)).toBe('Korrigiert (+5)')
    expect(describeInventoryEvent('corrected', -5)).toBe('Korrigiert (-5)')
  })

  it('beschreibt eine endgültige Löschung ohne Menge', () => {
    expect(describeInventoryEvent('deleted', null)).toBe('Endgültig gelöscht')
  })

  it('beschreibt ein Verschieben', () => {
    expect(describeInventoryEvent('moved', 2)).toBe('Verschoben')
  })
})
