import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { useRooms } from '../rooms/roomsApi'
import { useCreateBox } from './boxesApi'

export function NewBoxPage() {
  const [searchParams] = useSearchParams()
  const preselectedRoomId = searchParams.get('roomId') ?? ''

  const { data: rooms, isPending: roomsPending } = useRooms()
  const [roomId, setRoomId] = useState(preselectedRoomId)
  const [label, setLabel] = useState('')
  const [locationDetail, setLocationDetail] = useState('')
  const createBox = useCreateBox()
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const room = rooms?.find((r) => r.id === roomId)
    if (!room) return

    try {
      const box = await createBox.mutateAsync({
        roomId: room.id,
        roomCode: room.code,
        label,
        locationDetail: locationDetail.trim() === '' ? null : locationDetail,
      })
      navigate(`/kartons/${box.id}`, { replace: true })
    } catch {
      // Fehler wird unten über createBox.error angezeigt.
    }
  }

  return (
    <main>
      <h1>Neuen Karton anlegen</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="box-room">Raum</label>
          <br />
          <select
            id="box-room"
            required
            value={roomId}
            disabled={roomsPending}
            onChange={(event) => setRoomId(event.target.value)}
          >
            <option value="" disabled>
              Bitte wählen…
            </option>
            {rooms?.map((room) => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="box-label">Bezeichnung</label>
          <br />
          <input
            id="box-label"
            type="text"
            required
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="box-location">
            Genauere Position <small>(optional)</small>
          </label>
          <br />
          <input
            id="box-location"
            type="text"
            placeholder="z.B. Regal links, Fach 2"
            value={locationDetail}
            onChange={(event) => setLocationDetail(event.target.value)}
          />
        </p>
        {createBox.isError && (
          <p role="alert">Karton konnte nicht angelegt werden.</p>
        )}
        <button type="submit" disabled={createBox.isPending || !roomId}>
          {createBox.isPending ? 'Wird angelegt…' : 'Karton anlegen'}
        </button>
      </form>
    </main>
  )
}
