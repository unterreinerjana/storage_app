import Fuse from 'fuse.js'
import type { Product } from './productsApi'

// Findet auch ähnliche Schreibweisen und Teile eines Namens, z.B. "Schlaf" -> "Schlafsack".
export function searchProducts(
  products: Product[],
  query: string,
  limit = 5,
): Product[] {
  if (query.trim() === '') return []
  const fuse = new Fuse(products, { keys: ['name'], threshold: 0.4 })
  return fuse
    .search(query)
    .slice(0, limit)
    .map((result) => result.item)
}
