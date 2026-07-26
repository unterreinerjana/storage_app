import { Link } from 'react-router'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'

export function SettingsPage() {
  const { session } = useAuth()

  return (
    <main>
      <h1>Mehr</h1>
      {session && <p>Angemeldet als {session.user.email}</p>}
      <p>
        <Link to="/kategorien">Kategorien verwalten</Link>
      </p>
      <button type="button" onClick={() => supabase.auth.signOut()}>
        Abmelden
      </button>
    </main>
  )
}
