import { Link, useParams } from 'react-router'
import { useBoxes } from '../boxes/boxesApi'
import { useRoom } from './roomsApi'

export function RoomDetailPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const {
    data: room,
    isPending: roomPending,
    error: roomError,
  } = useRoom(roomId)
  const { data: boxes, isPending: boxesPending } = useBoxes(roomId)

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
                  <Link to={`/kartons/${box.id}`}>
                    {box.label} ({box.id})
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p>
            <Link to={`/kartons/neu?roomId=${room.id}`}>
              Neuen Karton anlegen
            </Link>
          </p>
        </>
      )}
    </main>
  )
}
