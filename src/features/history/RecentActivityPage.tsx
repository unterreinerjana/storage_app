import { Link } from 'react-router'
import { formatDateTime } from '../../lib/formatDateTime'
import { describeInventoryEvent } from './describeInventoryEvent'
import { useRecentEvents } from './historyApi'

export function RecentActivityPage() {
  const { data: events, isPending, error } = useRecentEvents()

  return (
    <main>
      <h1>Letzte Aktivitäten</h1>

      {isPending && <p>Lädt…</p>}
      {error && <p role="alert">Aktivitäten konnten nicht geladen werden.</p>}

      {events && events.length === 0 && <p>Noch keine Aktivitäten.</p>}

      {events && events.length > 0 && (
        <ul>
          {events.map((event) => (
            <li key={event.id}>
              {formatDateTime(event.createdAt)}
              <br />
              {event.productName} –{' '}
              {describeInventoryEvent(event.eventType, event.quantityDelta)}
              {event.boxId && event.boxLabel && (
                <>
                  <br />
                  <Link to={`/kartons/${event.boxId}`}>
                    {event.boxLabel} ({event.boxId})
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
