import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useCategories } from '../categories/categoriesApi'
import { useBoxes } from '../boxes/boxesApi'
import { useRooms } from '../rooms/roomsApi'
import { filterSearchResults } from './filterSearchResults'
import { useSearchIndex } from './searchApi'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [roomId, setRoomId] = useState('')
  const [boxId, setBoxId] = useState('')

  const { data: items, isPending, error } = useSearchIndex()
  const { data: categories } = useCategories()
  const { data: rooms } = useRooms()
  const { data: boxes } = useBoxes()

  const boxesInSelectedRoom = useMemo(
    () => (boxes ?? []).filter((box) => !roomId || box.room_id === roomId),
    [boxes, roomId],
  )

  const results = useMemo(
    () =>
      filterSearchResults(items ?? [], query, { categoryId, roomId, boxId }),
    [items, query, categoryId, roomId, boxId],
  )

  return (
    <main>
      <h1>Suche</h1>

      <p>
        <label htmlFor="search-query">Name</label>
        <br />
        <input
          id="search-query"
          type="search"
          placeholder="z.B. Schlafsack"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </p>

      <p>
        <label htmlFor="search-category">Kategorie</label>
        <br />
        <select
          id="search-category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Alle Kategorien</option>
          {categories?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </p>

      <p>
        <label htmlFor="search-room">Raum</label>
        <br />
        <select
          id="search-room"
          value={roomId}
          onChange={(event) => {
            setRoomId(event.target.value)
            setBoxId('')
          }}
        >
          <option value="">Alle Räume</option>
          {rooms?.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name}
            </option>
          ))}
        </select>
      </p>

      <p>
        <label htmlFor="search-box">Karton</label>
        <br />
        <select
          id="search-box"
          value={boxId}
          onChange={(event) => setBoxId(event.target.value)}
        >
          <option value="">Alle Kartons</option>
          {boxesInSelectedRoom.map((box) => (
            <option key={box.id} value={box.id}>
              {box.label} ({box.id})
            </option>
          ))}
        </select>
      </p>

      {isPending && <p>Lädt…</p>}
      {error && <p role="alert">Suche konnte nicht geladen werden.</p>}

      {items && results.length === 0 && <p>Keine Treffer.</p>}

      {results.length > 0 && (
        <ul>
          {results.map((result) => (
            <li key={result.productId}>
              <strong>{result.name}</strong> – {result.quantity}× (
              {result.categoryName})
              <br />
              <Link to={`/kartons/${result.boxId}`}>
                {result.boxLabel} ({result.boxId})
              </Link>
              , {result.roomName}
              {result.locationDetail && <> – {result.locationDetail}</>}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
