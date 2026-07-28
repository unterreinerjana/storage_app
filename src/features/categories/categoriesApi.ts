import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface Category {
  id: string
  name: string
}

async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .order('name')
  if (error) throw error
  return data
}

export function useCategories() {
  return useQuery({ queryKey: ['categories'], queryFn: fetchCategories })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['categories', 'create'],
    mutationFn: async (name: string): Promise<Category> => {
      const { data, error } = await supabase
        .from('categories')
        .insert({ name })
        .select('id, name')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['categories', 'update'],
    mutationFn: async (input: {
      id: string
      name: string
    }): Promise<Category> => {
      const { data, error } = await supabase
        .from('categories')
        .update({ name: input.name })
        .eq('id', input.id)
        .select('id, name')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useReassignCategoryProducts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['categories', 'reassignProducts'],
    mutationFn: async (input: {
      fromCategoryId: string
      toCategoryId: string
    }): Promise<void> => {
      const { error } = await supabase
        .from('products')
        .update({ category_id: input.toCategoryId })
        .eq('category_id', input.fromCategoryId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boxInventory'] })
      queryClient.invalidateQueries({ queryKey: ['boxFormerContents'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['searchIndex'] })
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['categories', 'delete'],
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.from('categories').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}
