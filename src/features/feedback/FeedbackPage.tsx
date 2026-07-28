import { useState, type FormEvent } from 'react'
import { formatDateTime } from '../../lib/formatDateTime'
import {
  useCreateFeedback,
  useDeleteFeedback,
  useFeedback,
  useToggleFeedbackDone,
  type FeedbackItem,
} from './feedbackApi'

function FeedbackRow({ item }: { item: FeedbackItem }) {
  const toggleDone = useToggleFeedbackDone()
  const deleteFeedback = useDeleteFeedback()

  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={item.done}
          onChange={(event) =>
            toggleDone.mutate({ id: item.id, done: event.target.checked })
          }
        />{' '}
        {item.message}
      </label>{' '}
      <small>{formatDateTime(item.createdAt)}</small>{' '}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => deleteFeedback.mutate(item.id)}
      >
        Löschen
      </button>
    </li>
  )
}

export function FeedbackPage() {
  const { data: feedback, isPending, error } = useFeedback()
  const [message, setMessage] = useState('')
  const createFeedback = useCreateFeedback()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await createFeedback.mutateAsync(message)
    setMessage('')
  }

  const open = feedback?.filter((item) => !item.done) ?? []
  const done = feedback?.filter((item) => item.done) ?? []

  return (
    <main>
      <h1>Feedback</h1>
      <p>
        Wunsch oder Fehler eintragen – hier abhaken, sobald es umgesetzt ist.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="feedback-message">Neuer Eintrag</label>
        <br />
        <textarea
          id="feedback-message"
          required
          rows={3}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <br />
        {createFeedback.isError && (
          <p role="alert">Feedback konnte nicht gespeichert werden.</p>
        )}
        <button type="submit" disabled={createFeedback.isPending}>
          Absenden
        </button>
      </form>

      {isPending && <p>Lädt…</p>}
      {error && <p role="alert">Feedback konnte nicht geladen werden.</p>}

      <h2>Offen</h2>
      {open.length === 0 ? (
        <p>Nichts Offenes.</p>
      ) : (
        <ul>
          {open.map((item) => (
            <FeedbackRow key={item.id} item={item} />
          ))}
        </ul>
      )}

      {done.length > 0 && (
        <>
          <h2>Erledigt</h2>
          <ul>
            {done.map((item) => (
              <FeedbackRow key={item.id} item={item} />
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
