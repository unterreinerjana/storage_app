import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { supabase } from '../../lib/supabaseClient'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setSubmitting(false)

    if (signInError) {
      setError('Anmeldung fehlgeschlagen. Bitte E-Mail und Passwort prüfen.')
      return
    }

    const from = (location.state as { from?: { pathname: string } } | null)
      ?.from
    navigate(from?.pathname ?? '/', { replace: true })
  }

  return (
    <main>
      <h1>Anmelden</h1>
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor="email">E-Mail</label>
          <br />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor="password">Passwort</label>
          <br />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </p>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Anmelden…' : 'Anmelden'}
        </button>
      </form>
    </main>
  )
}
