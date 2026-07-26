import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface Box {
  id: string
  room_id: string
  label: string
  location_detail: string | null
}

async function fetchBoxes(roomId?: string): Promise<Box[]> {
  let query = supabase
    .from('boxes')
    .select('id, room_id, label, location_detail')
    .order('id')
  if (roomId) {
    query = query.eq('room_id', roomId)
  }
  const { data, error } = await query
  if (error) throw error
  return data
}

// Ohne roomId werden alle Kartons geladen (z.B. für die Karton-Anzahl je Raum).
export function useBoxes(roomId?: string) {
  return useQuery({
    queryKey: ['boxes', roomId ?? 'all'],
    queryFn: () => fetchBoxes(roomId),
  })
}

async function fetchBox(boxId: string): Promise<Box> {
  const { data, error } = await supabase
    .from('boxes')
    .select('id, room_id, label, location_detail')
    .eq('id', boxId)
    .single()
  if (error) throw error
  return data
}

export function useBox(boxId: string | undefined) {
  return useQuery({
    queryKey: ['boxes', 'detail', boxId],
    queryFn: () => fetchBox(boxId as string),
    enabled: Boolean(boxId),
  })
}

// Für den QR-/Manuell-Scan: prüft nur, ob die ID existiert (kein Fehler bei 0 Treffern).
export async function boxExists(boxId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('boxes')
    .select('id')
    .eq('id', boxId)
    .maybeSingle()
  if (error) throw error
  return data !== null
}

export interface CreateBoxInput {
  roomId: string
  roomCode: string
  label: string
  locationDetail: string | null
}

export function useCreateBox() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['boxes', 'create'],
    mutationFn: async (input: CreateBoxInput): Promise<Box> => {
      const { data: boxId, error: idError } = await supabase.rpc(
        'next_box_id',
        {
          p_room_id: input.roomId,
          p_room_code: input.roomCode,
        },
      )
      if (idError) throw idError

      const { data, error } = await supabase
        .from('boxes')
        .insert({
          id: boxId,
          room_id: input.roomId,
          label: input.label,
          location_detail: input.locationDetail,
        })
        .select('id, room_id, label, location_detail')
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (box) => {
      queryClient.invalidateQueries({ queryKey: ['boxes', 'all'] })
      queryClient.invalidateQueries({ queryKey: ['boxes', box.room_id] })
    },
  })
}
