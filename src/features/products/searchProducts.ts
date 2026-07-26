import { fuzzySearchByName } from '../../lib/fuzzySearchByName'
import type { Product } from './productsApi'

// Für Vorschläge beim Einlagern: anders als die allgemeine Fuzzy-Suche zeigt
// eine leere Eingabe hier bewusst keine Vorschläge (statt aller Produkte).
export function searchProducts(
  products: Product[],
  query: string,
  limit = 5,
): Product[] {
  if (query.trim() === '') return []
  return fuzzySearchByName(products, query).slice(0, limit)
}
