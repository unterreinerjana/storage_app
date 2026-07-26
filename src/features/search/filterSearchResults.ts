import { fuzzySearchByName } from '../../lib/fuzzySearchByName'
import type { SearchResultItem } from './searchApi'

export interface SearchFilters {
  categoryId?: string
  roomId?: string
  boxId?: string
}

export function filterSearchResults(
  items: SearchResultItem[],
  query: string,
  filters: SearchFilters,
): SearchResultItem[] {
  const filtered = items.filter((item) => {
    if (filters.categoryId && item.categoryId !== filters.categoryId)
      return false
    if (filters.roomId && item.roomId !== filters.roomId) return false
    if (filters.boxId && item.boxId !== filters.boxId) return false
    return true
  })

  return fuzzySearchByName(filtered, query)
}
