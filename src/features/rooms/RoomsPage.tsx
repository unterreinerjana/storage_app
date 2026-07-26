import { useMemo } from 'react'
import { Link } from 'react-router'
import { useBoxes } from '../boxes/boxesApi'
import { useRooms } from './roomsApi'

export function RoomsPage() {
  const { data: rooms, isPending: roomsPending, error: roomsError } = useRooms()
  const { data: boxes } = useBoxes()

  const boxCountByRoom = useMemo(() => {
    const counts = new Map<string, number>()
    for (const box of boxes ?? []) {
      counts.set(box.room_id, (counts.get(box.room_id) ?? 0) + 1)
    }
    return counts
  }, [boxes])

  return (
    <main>
      <h1>Räume</h1>

      {roomsPending && <p>Lädt…</p>}
      {roomsError && <p role="alert">Räume konnten nicht geladen werden.</p>}

      {rooms && rooms.length === 0 && <p>Noch keine Räume angelegt.</p>}

      {rooms && rooms.length > 0 && (
        <ul>
          {rooms.map((room) => (
            <li key={room.id}>
              <Link to={`/raeume/${room.id}`}>
                {room.name} ({boxCountByRoom.get(room.id) ?? 0}{' '}
                {boxCountByRoom.get(room.id) === 1 ? 'Karton' : 'Kartons'})
              </Link>
            </li>
          ))}
        </ul>
      )}

      <p>
        <Link to="/raeume/neu">Neuen Raum anlegen</Link>
      </p>
    </main>
  )
}
