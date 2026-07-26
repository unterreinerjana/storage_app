import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../../lib/supabaseClient'

export interface BoxInventoryItem {
  productId: string
  name: string
  note: string | null
  categoryId: string
  quantity: number
}

async function fetchBoxInventory(boxId: string): Promise<BoxInventoryItem[]> {
  const { data: inventoryRows, error: inventoryError } = await supabase
    .from('inventory')
    .select('product_id, quantity')
    .eq('box_id', boxId)
  if (inventoryError) throw inventoryError
  if (inventoryRows.length === 0) return []

  const productIds = inventoryRows.map((row) => row.product_id)
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, note, category_id')
    .in('id', productIds)
  if (productsError) throw productsError

  const productById = new Map(products.map((product) => [product.id, product]))

  return inventoryRows.flatMap((row) => {
    const product = productById.get(row.product_id)
    if (!product) return []
    return [
      {
        productId: product.id,
        name: product.name,
        note: product.note,
        categoryId: product.category_id,
        quantity: row.quantity,
      },
    ]
  })
}

export function useBoxInventory(boxId: string | undefined) {
  return useQuery({
    queryKey: ['boxInventory', boxId],
    queryFn: () => fetchBoxInventory(boxId as string),
    enabled: Boolean(boxId),
  })
}

export interface BoxQuantity {
  boxId: string
  quantity: number
}

async function fetchBoxQuantities(): Promise<BoxQuantity[]> {
  const { data, error } = await supabase
    .from('inventory')
    .select('box_id, quantity')
  if (error) throw error
  return data.map((row) => ({ boxId: row.box_id, quantity: row.quantity }))
}

// Für Artikel-Anzahlen in Übersichten (Räume, Kartons je Raum): eine schlanke
// Abfrage ohne Produkt-/Kategorie-Join, da dort nur Mengen je Karton gebraucht werden.
export function useBoxQuantities() {
  return useQuery({ queryKey: ['boxQuantities'], queryFn: fetchBoxQuantities })
}

export interface FormerBoxProduct {
  productId: string
  name: string
  categoryId: string
}

async function fetchBoxFormerContents(
  boxId: string,
): Promise<FormerBoxProduct[]> {
  const { data: rows, error: rowsError } = await supabase
    .from('box_former_contents')
    .select('product_id')
    .eq('box_id', boxId)
  if (rowsError) throw rowsError
  if (rows.length === 0) return []

  const productIds = rows.map((row) => row.product_id)
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select('id, name, category_id')
    .in('id', productIds)
  if (productsError) throw productsError

  return products.map((product) => ({
    productId: product.id,
    name: product.name,
    categoryId: product.category_id,
  }))
}

export function useBoxFormerContents(boxId: string | undefined) {
  return useQuery({
    queryKey: ['boxFormerContents', boxId],
    queryFn: () => fetchBoxFormerContents(boxId as string),
    enabled: Boolean(boxId),
  })
}

function invalidateBoxQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  boxId: string,
) {
  queryClient.invalidateQueries({ queryKey: ['boxInventory', boxId] })
  queryClient.invalidateQueries({ queryKey: ['boxFormerContents', boxId] })
  queryClient.invalidateQueries({ queryKey: ['products'] })
  queryClient.invalidateQueries({ queryKey: ['boxQuantities'] })
}

export type AddItemInput = { boxId: string; quantity: number } & (
  | { kind: 'existing'; productId: string }
  | { kind: 'new'; name: string; categoryId: string; note: string | null }
)

// Bestandsänderung + inventory_events-Eintrag laufen serverseitig atomar in
// einer Transaktion (RPC add_inventory_item), nicht als getrennte Requests.
export function useAddItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['inventory', 'add'],
    mutationFn: async (input: AddItemInput): Promise<void> => {
      const { error } =
        input.kind === 'existing'
          ? await supabase.rpc('add_inventory_item', {
              p_box_id: input.boxId,
              p_quantity: input.quantity,
              p_product_id: input.productId,
            })
          : await supabase.rpc('add_inventory_item', {
              p_box_id: input.boxId,
              p_quantity: input.quantity,
              p_new_product_name: input.name,
              p_new_product_category_id: input.categoryId,
              p_new_product_note: input.note,
            })
      if (error) throw error
    },
    onSuccess: (_data, input) => {
      invalidateBoxQueries(queryClient, input.boxId)
    },
  })
}

// Wirkt auf Produktebene, nicht auf einen einzelnen Karton: das Produkt kann
// in mehreren Kartons gleichzeitig liegen, daher wird nach jeder Kartons-
// Ansicht ungültig gemacht statt nur nach einer bestimmten boxId.
export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['products', 'delete'],
    mutationFn: async (productId: string): Promise<void> => {
      const { error } = await supabase.rpc('delete_product', {
        p_product_id: productId,
      })
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boxInventory'] })
      queryClient.invalidateQueries({ queryKey: ['boxFormerContents'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: ['searchIndex'] })
      queryClient.invalidateQueries({ queryKey: ['boxQuantities'] })
    },
  })
}

export interface RemoveItemInput {
  boxId: string
  productId: string
  quantityToRemove: number
}

// Bestandsänderung + inventory_events-Eintrag laufen serverseitig atomar in
// einer Transaktion (RPC remove_inventory_item), nicht als getrennte Requests.
export function useRemoveItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['inventory', 'remove'],
    mutationFn: async (input: RemoveItemInput): Promise<void> => {
      const { error } = await supabase.rpc('remove_inventory_item', {
        p_box_id: input.boxId,
        p_product_id: input.productId,
        p_quantity: input.quantityToRemove,
      })
      if (error) throw error
    },
    onSuccess: (_data, input) => {
      invalidateBoxQueries(queryClient, input.boxId)
    },
  })
}
