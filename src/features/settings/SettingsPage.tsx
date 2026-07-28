import { Link } from 'react-router'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../auth/AuthContext'

export function SettingsPage() {
  const { session } = useAuth()

  return (
    <main>
      <h1>Mehr</h1>
      {session && <p>Angemeldet als {session.user.email}</p>}
      <ul>
        <li>
          <Link to="/verlauf" className="nav-row">
            Letzte Aktivitäten
          </Link>
        </li>
        <li>
          <Link to="/kategorien" className="nav-row">
            Kategorien verwalten
          </Link>
        </li>
        <li>
          <Link to="/kartons/qr-export" className="nav-row">
            Alle QR-Codes als PDF
          </Link>
        </li>
        <li>
          <Link to="/feedback" className="nav-row">
            Feedback geben
          </Link>
        </li>
      </ul>
      <button
        type="button"
        className="btn-secondary"
        onClick={() => supabase.auth.signOut()}
      >
        Abmelden
      </button>
    </main>
  )
}
