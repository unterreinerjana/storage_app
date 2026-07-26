import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { useCategories } from '../categories/categoriesApi'
import { AddItemForm } from '../inventory/AddItemForm'
import { DeleteProductControl } from '../inventory/DeleteProductControl'
import {
  useBoxFormerContents,
  useBoxInventory,
} from '../inventory/inventoryApi'
import { RemoveItemControl } from '../inventory/RemoveItemControl'
import { generateBoxQrDataUrl } from '../../lib/qrcode/generateBoxQrDataUrl'
import { useRoom } from '../rooms/roomsApi'
import { useBox } from './boxesApi'

function useBoxQrCode(boxId: string | undefined) {
  const [result, setResult] = useState<{
    boxId: string
    dataUrl: string
  } | null>(null)

  useEffect(() => {
    if (!boxId) return

    let cancelled = false
    generateBoxQrDataUrl(boxId).then((dataUrl) => {
      if (!cancelled) setResult({ boxId, dataUrl })
    })

    return () => {
      cancelled = true
    }
  }, [boxId])

  // Verwirft ein Ergebnis, das noch für die vorherige boxId generiert wurde.
  if (!result || result.boxId !== boxId) return null
  return result.dataUrl
}

export function BoxDetailPage() {
  const { boxId } = useParams<{ boxId: string }>()
  const { data: box, isPending: boxPending, error: boxError } = useBox(boxId)
  const { data: room } = useRoom(box?.room_id)
  const qrDataUrl = useBoxQrCode(box?.id)
  const { data: categories } = useCategories()
  const { data: inventory, isPending: inventoryPending } =
    useBoxInventory(boxId)
  const { data: formerContents } = useBoxFormerContents(boxId)
  const [showAddForm, setShowAddForm] = useState(false)

  const categoryNameById = useMemo(
    () =>
      new Map(
        (categories ?? []).map((category) => [category.id, category.name]),
      ),
    [categories],
  )

  return (
    <main>
      {boxPending && <p>Lädt…</p>}
      {boxError && <p role="alert">Karton konnte nicht geladen werden.</p>}

      {box && (
        <>
          <h1>{box.label}</h1>
          <p>
            ID: {box.id}
            <br />
            Raum: {room?.name ?? '…'}
            {box.location_detail && (
              <>
                <br />
                Position: {box.location_detail}
              </>
            )}
          </p>

          <div className="print-area">
            {qrDataUrl && (
              <>
                <img
                  src={qrDataUrl}
                  alt={`QR-Code für Karton ${box.id}`}
                  width={256}
                  height={256}
                />
                <p>{box.id}</p>
              </>
            )}
          </div>

          {qrDataUrl && (
            <p>
              <a href={qrDataUrl} download={`${box.id}.png`}>
                QR-Code herunterladen
              </a>{' '}
              ·{' '}
              <button
                type="button"
                className="btn-secondary"
                onClick={() => window.print()}
              >
                Drucken
              </button>
            </p>
          )}

          <h2>Inhalt</h2>

          {inventoryPending && <p>Lädt…</p>}
          {inventory && inventory.length === 0 && (
            <p>Aktuell keine Gegenstände in diesem Karton.</p>
          )}

          {inventory && inventory.length > 0 && (
            <ul>
              {inventory.map((item) => (
                <li key={item.productId}>
                  {item.name} ({item.quantity}×,{' '}
                  {categoryNameById.get(item.categoryId) ?? '—'})
                  {item.note && <> – {item.note}</>}{' '}
                  <RemoveItemControl
                    boxId={box.id}
                    productId={item.productId}
                    currentQuantity={item.quantity}
                  />{' '}
                  <DeleteProductControl
                    productId={item.productId}
                    productName={item.name}
                  />
                </li>
              ))}
            </ul>
          )}

          {showAddForm ? (
            <AddItemForm boxId={box.id} onDone={() => setShowAddForm(false)} />
          ) : (
            <p>
              <button type="button" onClick={() => setShowAddForm(true)}>
                + Gegenstand einlagern
              </button>
            </p>
          )}

          {formerContents && formerContents.length > 0 && (
            <>
              <h2>Früher enthalten</h2>
              <ul>
                {formerContents.map((product) => (
                  <li key={product.productId}>
                    {product.name} (
                    {categoryNameById.get(product.categoryId) ?? '—'}){' '}
                    <DeleteProductControl
                      productId={product.productId}
                      productName={product.name}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </main>
  )
}
