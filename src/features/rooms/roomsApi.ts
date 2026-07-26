import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface Room {
  id: string
  name: string
  code: string
}

async function fetchRooms(): Promise<Room[]> {
  const { data, error } = await supabase
    .from('rooms')
    .select('id, name, code')
    .order('name')
  if (error) throw error
  return data
}

export function useRooms() {
  return useQuery({ queryKey: ['rooms'], queryFn: fetchRooms })
}

async function fetchRoom(roomId: string): Promise<Room> {
  const { data, error } = await supabase
    .from('rooms')
    .select('id, name, code')
    .eq('id', roomId)
    .single()
  if (error) throw error
  return data
}

export function useRoom(roomId: string | undefined) {
  return useQuery({
    queryKey: ['rooms', roomId],
    queryFn: () => fetchRoom(roomId as string),
    enabled: Boolean(roomId),
  })
}

export interface CreateRoomInput {
  name: string
  code: string
}

export function useCreateRoom() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['rooms', 'create'],
    mutationFn: async (input: CreateRoomInput): Promise<Room> => {
      const { data, error } = await supabase
        .from('rooms')
        .insert(input)
        .select('id, name, code')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })
}
