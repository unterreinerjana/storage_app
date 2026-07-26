import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'
import type { InventoryEventType } from '../../types/database'

export interface RecentEvent {
  id: string
  createdAt: string
  eventType: InventoryEventType
  quantityDelta: number | null
  productName: string
  boxId: string | null
  boxLabel: string | null
}

const RECENT_EVENTS_LIMIT = 20

async function fetchRecentEvents(): Promise<RecentEvent[]> {
  const { data: events, error: eventsError } = await supabase
    .from('inventory_events')
    .select(
      'id, product_id, event_type, box_id, to_box_id, quantity_delta, created_at',
    )
    .order('created_at', { ascending: false })
    .limit(RECENT_EVENTS_LIMIT)
  if (eventsError) throw eventsError
  if (events.length === 0) return []

  // Ohne deleted_at-Filter, damit auch Namen inzwischen gelöschter Produkte angezeigt werden.
  const productIds = [...new Set(events.map((event) => event.product_id))]
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name')
    .in('id', productIds)
  if (productsError) throw productsError
  const productById = new Map(products.map((product) => [product.id, product]))

  const boxIds = [
    ...new Set(
      events
        .flatMap((event) => [event.box_id, event.to_box_id])
        .filter((id) => id !== null),
    ),
  ]
  const { data: boxes, error: boxesError } = await supabase
    .from('boxes')
    .select('id, label')
    .in('id', boxIds)
  if (boxesError) throw boxesError
  const boxById = new Map(boxes.map((box) => [box.id, box]))

  return events.map((event) => {
    // 'moved' hat kein eigenes box_id, sondern from/to; 'deleted' hat gar keinen Karton.
    const relevantBoxId = event.box_id ?? event.to_box_id
    return {
      id: event.id,
      createdAt: event.created_at,
      eventType: event.event_type,
      quantityDelta: event.quantity_delta,
      productName:
        productById.get(event.product_id)?.name ?? '(unbekanntes Produkt)',
      boxId: relevantBoxId,
      boxLabel: relevantBoxId
        ? (boxById.get(relevantBoxId)?.label ?? null)
        : null,
    }
  })
}

// Zeigt die letzten Bestandsänderungen app-weit, unabhängig von Karton/Produkt.
export function useRecentEvents() {
  return useQuery({ queryKey: ['recentEvents'], queryFn: fetchRecentEvents })
}
