import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { useBoxes } from '../boxes/boxesApi'
import { useBoxQuantities } from '../inventory/inventoryApi'
import { useRoom } from './roomsApi'

export function RoomDetailPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const {
    data: room,
    isPending: roomPending,
    error: roomError,
  } = useRoom(roomId)
  const { data: boxes, isPending: boxesPending } = useBoxes(roomId)
  const { data: boxQuantities } = useBoxQuantities()

  const quantityByBox = useMemo(() => {
    const map = new Map<string, number>()
    for (const row of boxQuantities ?? []) {
      map.set(row.boxId, (map.get(row.boxId) ?? 0) + row.quantity)
    }
    return map
  }, [boxQuantities])

  return (
    <main>
      {roomPending && <p>Lädt…</p>}
      {roomError && <p role="alert">Raum konnte nicht geladen werden.</p>}

      {room && (
        <>
          <h1>{room.name}</h1>

          {boxesPending && <p>Lädt…</p>}
          {boxes && boxes.length === 0 && (
            <p>Noch keine Kartons in diesem Raum.</p>
          )}

          {boxes && boxes.length > 0 && (
            <ul>
              {boxes.map((box) => (
                <li key={box.id}>
                  <Link to={`/kartons/${box.id}`} className="nav-row">
                    {box.label} ({box.id}, {quantityByBox.get(box.id) ?? 0}{' '}
                    Artikel)
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link to={`/kartons/neu?roomId=${room.id}`} className="cta-link">
            Neuen Karton anlegen
          </Link>
        </>
      )}
    </main>
  )
}
