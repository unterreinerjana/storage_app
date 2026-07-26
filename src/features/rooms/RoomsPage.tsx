import { useMemo } from 'react'
import { Link } from 'react-router'
import { useBoxes } from '../boxes/boxesApi'
import { useBoxQuantities } from '../inventory/inventoryApi'
import { useRooms } from './roomsApi'

export function RoomsPage() {
  const { data: rooms, isPending: roomsPending, error: roomsError } = useRooms()
  const { data: boxes } = useBoxes()
  const { data: boxQuantities } = useBoxQuantities()

  const roomIdByBox = useMemo(
    () => new Map((boxes ?? []).map((box) => [box.id, box.room_id])),
    [boxes],
  )

  const boxCountByRoom = useMemo(() => {
    const counts = new Map<string, number>()
    for (const box of boxes ?? []) {
      counts.set(box.room_id, (counts.get(box.room_id) ?? 0) + 1)
    }
    return counts
  }, [boxes])

  const itemCountByRoom = useMemo(() => {
    const counts = new Map<string, number>()
    for (const row of boxQuantities ?? []) {
      const roomId = roomIdByBox.get(row.boxId)
      if (!roomId) continue
      counts.set(roomId, (counts.get(roomId) ?? 0) + row.quantity)
    }
    return counts
  }, [boxQuantities, roomIdByBox])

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
              <Link to={`/raeume/${room.id}`} className="nav-row">
                {room.name} ({boxCountByRoom.get(room.id) ?? 0}{' '}
                {boxCountByRoom.get(room.id) === 1 ? 'Karton' : 'Kartons'} mit{' '}
                {itemCountByRoom.get(room.id) ?? 0} Artikel)
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to="/raeume/neu" className="cta-link">
        Neuen Raum anlegen
      </Link>
    </main>
  )
}
