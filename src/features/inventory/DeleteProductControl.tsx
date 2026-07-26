import { useState } from 'react'
import { useDeleteProduct } from './inventoryApi'

export function DeleteProductControl({
  productId,
  productName,
}: {
  productId: string
  productName: string
}) {
  const [confirming, setConfirming] = useState(false)
  const deleteProduct = useDeleteProduct()

  async function handleConfirm() {
    await deleteProduct.mutateAsync(productId)
  }

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn-danger"
        onClick={() => setConfirming(true)}
      >
        Endgültig löschen
      </button>
    )
  }

  return (
    <span>
      „{productName}“ wirklich endgültig löschen? Das kann nicht rückgängig
      gemacht werden und entfernt den Gegenstand aus allen Kartons.{' '}
      <button
        type="button"
        className="btn-danger"
        onClick={handleConfirm}
        disabled={deleteProduct.isPending}
      >
        {deleteProduct.isPending ? 'Wird gelöscht…' : 'Ja, endgültig löschen'}
      </button>{' '}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setConfirming(false)}
      >
        Abbrechen
      </button>
      {deleteProduct.isError && <p role="alert">Löschen fehlgeschlagen.</p>}
    </span>
  )
}
