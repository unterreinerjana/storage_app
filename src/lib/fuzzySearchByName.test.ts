import { describe, expect, it } from 'vitest'
import { fuzzySearchByName } from './fuzzySearchByName'

const items = [
  { name: 'Schlafsack' },
  { name: 'Zelt' },
  { name: 'Schlafmatte' },
]

describe('fuzzySearchByName', () => {
  it('findet Einträge über Teile eines Namens', () => {
    const names = fuzzySearchByName(items, 'Schlaf').map((item) => item.name)
    expect(names).toContain('Schlafsack')
    expect(names).toContain('Schlafmatte')
    expect(names).not.toContain('Zelt')
  })

  it('liefert bei leerer Suche alle Einträge unverändert', () => {
    expect(fuzzySearchByName(items, '')).toEqual(items)
  })

  it('liefert nichts, wenn kein Eintrag passt', () => {
    expect(fuzzySearchByName(items, 'xyzxyz')).toEqual([])
  })
})
