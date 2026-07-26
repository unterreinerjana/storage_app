import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { suggestRoomCode } from '../../lib/roomCode'
import { useCreateRoom } from './roomsApi'

function isDuplicateCodeError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === '23505'
  )
}

export function NewRoomPage() {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [codeManuallyEdited, setCodeManuallyEdited] = useState(false)
  const createRoom = useCreateRoom()
  const navigate = useNavigate()

  function handleNameChange(value: string) {
    setName(value)
    if (!codeManuallyEdited) {
      setCode(suggestRoomCode(value))
    }
  }

  function handleCodeChange(value: string) {
    setCodeManuallyEdited(true)
    setCode(value.toUpperCase())
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const room = await createRoom.mutateAsync({ name, code })
      navigate(`/raeume/${room.id}`, { replace: true })
    } catch {
      // Fehler wird unten über createRoom.error angezeigt.
    }
  }

  return (
    <main>
      <h1>Neuen Raum anlegen</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="room-name">Bezeichnung</label>
          <br />
          <input
            id="room-name"
            type="text"
            required
            value={name}
            onChange={(event) => handleNameChange(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="room-code">
            Code <small>(Präfix der Karton-IDs, z.B. „KELLER“)</small>
          </label>
          <br />
          <input
            id="room-code"
            type="text"
            required
            value={code}
            onChange={(event) => handleCodeChange(event.target.value)}
          />
        </p>
        {createRoom.isError && (
          <p role="alert">
            {isDuplicateCodeError(createRoom.error)
              ? 'Dieser Code wird bereits verwendet. Bitte einen anderen wählen.'
              : 'Raum konnte nicht angelegt werden.'}
          </p>
        )}
        <button type="submit" disabled={createRoom.isPending}>
          {createRoom.isPending ? 'Wird angelegt…' : 'Raum anlegen'}
        </button>
      </form>
    </main>
  )
}
