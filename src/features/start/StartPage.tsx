import { Link } from 'react-router'
import './StartPage.css'

export function StartPage() {
  return (
    <main>
      <h1>Lager &amp; Kartons</h1>
      <Link to="/scan" className="scan-cta">
        QR-Code scannen
      </Link>
      <p>Weitere Schnellzugriffe folgen in Kürze.</p>
    </main>
  )
}
