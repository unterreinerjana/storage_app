import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface FeedbackItem {
  id: string
  message: string
  done: boolean
  createdAt: string
}

async function fetchFeedback(): Promise<FeedbackItem[]> {
  const { data, error } = await supabase
    .from('feedback')
    .select('id, message, done, created_at')
    .order('done', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((row) => ({
    id: row.id,
    message: row.message,
    done: row.done,
    createdAt: row.created_at,
  }))
}

export function useFeedback() {
  return useQuery({ queryKey: ['feedback'], queryFn: fetchFeedback })
}

export function useCreateFeedback() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['feedback', 'create'],
    mutationFn: async (message: string): Promise<void> => {
      const { error } = await supabase.from('feedback').insert({ message })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] })
    },
  })
}

export function useToggleFeedbackDone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['feedback', 'toggleDone'],
    mutationFn: async (input: { id: string; done: boolean }): Promise<void> => {
      const { error } = await supabase
        .from('feedback')
        .update({ done: input.done, done_at: input.done ? new Date().toISOString() : null })
        .eq('id', input.id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] })
    },
  })
}

export function useDeleteFeedback() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['feedback', 'delete'],
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.from('feedback').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] })
    },
  })
}
