import { describe, expect, it } from 'vitest'
import { filterSearchResults } from './filterSearchResults'
import type { SearchResultItem } from './searchApi'

function item(overrides: Partial<SearchResultItem>): SearchResultItem {
  return {
    productId: 'p1',
    name: 'Schlafsack',
    quantity: 1,
    categoryId: 'camping',
    categoryName: 'Camping',
    boxId: 'KELLER-001',
    boxLabel: 'Campingkiste',
    roomId: 'keller',
    roomName: 'Keller',
    locationDetail: null,
    ...overrides,
  }
}

const items: SearchResultItem[] = [
  item({
    productId: '1',
    name: 'Schlafsack',
    categoryId: 'camping',
    roomId: 'keller',
    boxId: 'KELLER-001',
  }),
  item({
    productId: '2',
    name: 'Zelt',
    categoryId: 'camping',
    roomId: 'dachboden',
    boxId: 'DACHBODEN-001',
  }),
  item({
    productId: '3',
    name: 'Schraubenzieher',
    categoryId: 'werkzeug',
    roomId: 'keller',
    boxId: 'KELLER-002',
  }),
]

describe('filterSearchResults', () => {
  it('findet Gegenstände über Teile eines Namens', () => {
    const names = filterSearchResults(items, 'Schlaf', {}).map(
      (result) => result.name,
    )
    expect(names).toEqual(['Schlafsack'])
  })

  it('liefert ohne Suchtext alle (gefilterten) Ergebnisse', () => {
    expect(filterSearchResults(items, '', {})).toHaveLength(3)
  })

  it('filtert nach Kategorie', () => {
    const names = filterSearchResults(items, '', {
      categoryId: 'werkzeug',
    }).map((r) => r.name)
    expect(names).toEqual(['Schraubenzieher'])
  })

  it('filtert nach Raum', () => {
    const names = filterSearchResults(items, '', { roomId: 'keller' })
      .map((r) => r.name)
      .sort()
    expect(names).toEqual(['Schlafsack', 'Schraubenzieher'])
  })

  it('filtert nach Karton', () => {
    const names = filterSearchResults(items, '', { boxId: 'KELLER-002' }).map(
      (r) => r.name,
    )
    expect(names).toEqual(['Schraubenzieher'])
  })

  it('kombiniert Suchtext und Filter', () => {
    const names = filterSearchResults(items, 'sack', { roomId: 'keller' }).map(
      (r) => r.name,
    )
    expect(names).toEqual(['Schlafsack'])
  })
})
