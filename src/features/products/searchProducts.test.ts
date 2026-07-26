import { describe, expect, it } from 'vitest'
import type { Product } from './productsApi'
import { searchProducts } from './searchProducts'

const products: Product[] = [
  { id: '1', name: 'Schlafsack', category_id: 'camping', note: null },
  { id: '2', name: 'Zelt', category_id: 'camping', note: null },
  { id: '3', name: 'Schlafmatte', category_id: 'camping', note: null },
]

describe('searchProducts', () => {
  it('findet Produkte über Teile eines Namens', () => {
    const names = searchProducts(products, 'Schlaf').map(
      (product) => product.name,
    )
    expect(names).toContain('Schlafsack')
    expect(names).toContain('Schlafmatte')
    expect(names).not.toContain('Zelt')
  })

  it('liefert nichts für eine leere Suche', () => {
    expect(searchProducts(products, '')).toEqual([])
  })

  it('liefert nichts, wenn kein Produkt passt', () => {
    expect(searchProducts(products, 'xyzxyz')).toEqual([])
  })
})
