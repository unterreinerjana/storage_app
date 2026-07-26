import { Link } from 'react-router'
import './StartPage.css'

export function StartPage() {
  return (
    <main>
      <h1>Lager &amp; Kartons</h1>
      <Link to="/scan" className="scan-cta">
        QR-Code scannen
      </Link>

      <h2>So funktioniert&apos;s</h2>
      <ol>
        <li>
          Raum und Karton anlegen, QR-Code drucken und auf den Karton kleben.
        </li>
        <li>QR-Code scannen, um einen Karton direkt zu öffnen.</li>
        <li>Mit „+" Gegenstände einlagern, mit „–" entnehmen.</li>
        <li>Über die Suche jederzeit wiederfinden, was wo liegt.</li>
      </ol>
    </main>
  )
}
