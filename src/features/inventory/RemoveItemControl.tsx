import { useState, type FormEvent } from 'react'
import { useRemoveItem } from './inventoryApi'

export function RemoveItemControl({
  boxId,
  productId,
  currentQuantity,
}: {
  boxId: string
  productId: string
  currentQuantity: number
}) {
  const [open, setOpen] = useState(false)
  const [amount, setAmount] = useState(currentQuantity)
  const removeItem = useRemoveItem()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await removeItem.mutateAsync({
      boxId,
      productId,
      quantityToRemove: amount,
    })
    setOpen(false)
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}>
        Entnehmen
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Menge:{' '}
        <input
          type="number"
          min={1}
          max={currentQuantity}
          required
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value))}
        />
      </label>{' '}
      <button type="submit" disabled={removeItem.isPending}>
        Bestätigen
      </button>{' '}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setOpen(false)}
      >
        Abbrechen
      </button>
      {removeItem.isError && <p role="alert">Entnahme fehlgeschlagen.</p>}
    </form>
  )
}
