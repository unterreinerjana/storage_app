import { useState } from 'react'
import { useNavigate } from 'react-router'
import { isForeignKeyViolation } from '../../lib/postgresErrors'
import { useDeleteBox } from './boxesApi'

export function DeleteBoxControl({
  boxId,
  boxLabel,
  roomId,
}: {
  boxId: string
  boxLabel: string
  roomId: string
}) {
  const [confirming, setConfirming] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const deleteBox = useDeleteBox()
  const navigate = useNavigate()

  async function handleConfirm() {
    setErrorMessage(null)
    try {
      await deleteBox.mutateAsync({ id: boxId, roomId })
      navigate(`/raeume/${roomId}`)
    } catch (error) {
      setErrorMessage(
        isForeignKeyViolation(error)
          ? 'Dieser Karton enthält noch Gegenstände. Bitte zuerst leeren, bevor du ihn löschst.'
          : 'Karton konnte nicht gelöscht werden.',
      )
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        className="btn-danger"
        onClick={() => setConfirming(true)}
      >
        Karton löschen
      </button>
    )
  }

  return (
    <p>
      „{boxLabel}“ wirklich löschen? Das kann nicht rückgängig gemacht werden.{' '}
      <button
        type="button"
        className="btn-danger"
        onClick={handleConfirm}
        disabled={deleteBox.isPending}
      >
        {deleteBox.isPending ? 'Wird gelöscht…' : 'Ja, löschen'}
      </button>{' '}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setConfirming(false)}
      >
        Abbrechen
      </button>
      {errorMessage && <span role="alert"> {errorMessage}</span>}
    </p>
  )
}
