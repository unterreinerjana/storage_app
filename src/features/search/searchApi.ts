import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface SearchResultItem {
  productId: string
  name: string
  quantity: number
  categoryId: string
  categoryName: string
  boxId: string
  boxLabel: string
  roomId: string
  roomName: string
  locationDetail: string | null
}

async function fetchSearchIndex(): Promise<SearchResultItem[]> {
  const [
    { data: inventory, error: inventoryError },
    { data: products, error: productsError },
    { data: categories, error: categoriesError },
    { data: boxes, error: boxesError },
    { data: rooms, error: roomsError },
  ] = await Promise.all([
    supabase.from('inventory').select('product_id, box_id, quantity'),
    supabase
      .from('products')
      .select('id, name, category_id')
      .is('deleted_at', null),
    supabase.from('categories').select('id, name'),
    supabase.from('boxes').select('id, room_id, label, location_detail'),
    supabase.from('rooms').select('id, name'),
  ])
  if (inventoryError) throw inventoryError
  if (productsError) throw productsError
  if (categoriesError) throw categoriesError
  if (boxesError) throw boxesError
  if (roomsError) throw roomsError

  const productById = new Map(products.map((product) => [product.id, product]))
  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  )
  const boxById = new Map(boxes.map((box) => [box.id, box]))
  const roomById = new Map(rooms.map((room) => [room.id, room]))

  return inventory.flatMap((row) => {
    const product = productById.get(row.product_id)
    const box = boxById.get(row.box_id)
    if (!product || !box) return []
    const category = categoryById.get(product.category_id)
    const room = roomById.get(box.room_id)

    return [
      {
        productId: product.id,
        name: product.name,
        quantity: row.quantity,
        categoryId: product.category_id,
        categoryName: category?.name ?? '—',
        boxId: box.id,
        boxLabel: box.label,
        roomId: box.room_id,
        roomName: room?.name ?? '—',
        locationDetail: box.location_detail,
      },
    ]
  })
}

// Grundlage der zentralen Suche: alle aktuell eingelagerten Gegenstände,
// bereits mit Kategorie/Karton/Raum verknüpft. Filterung/Fuzzy-Suche laufen
// clientseitig darüber (siehe filterSearchResults), Haushaltsgröße vorausgesetzt.
export function useSearchIndex() {
  return useQuery({ queryKey: ['searchIndex'], queryFn: fetchSearchIndex })
}
