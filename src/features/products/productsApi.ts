import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface Product {
  id: string
  name: string
  category_id: string
  note: string | null
}

async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('id, name, category_id, note')
    .is('deleted_at', null)
    .order('name')
  if (error) throw error
  return data
}

// Alle (nicht gelöschten) Produkte, Basis für die Fuzzy-Suche beim Einlagern.
export function useProducts() {
  return useQuery({ queryKey: ['products'], queryFn: fetchProducts })
}
