# CLAUDE.md

## Projekt

Private, mobile-first Web-App zur Verwaltung von Lagerorten (Räumen) und Kartons inkl.
Inhalt. Jeder Karton hat eine eindeutige ID (Format `RAUM-NNN`) und einen QR-Code.
Details siehe `Aufgabenstellung_storage_app.md`.

## Tech-Stack

- React + TypeScript (strict) + Vite
- React Router (HashRouter)
- Supabase (Postgres + Auth) über `@supabase/supabase-js`
- TanStack Query für Server-State
- `qrcode` (Erzeugen) / `@yudiel/react-qr-scanner` (Scannen)
- Fuse.js (Fuzzy-Suche)
- vite-plugin-pwa (PWA/Installierbarkeit)
- Vitest + React Testing Library (Tests)
- Deployment: GitHub Actions → GitHub Pages

## Sprache

- Benutzeroberfläche: Deutsch
- Code, Bezeichner, Kommentare, Commit-Messages: Englisch
- Diese Datei und Projektdokumentation: Deutsch

## Sicherheit (nicht verhandelbar)

- Niemals den Supabase `service_role`-Key im Frontend oder Repository verwenden –
  nur URL + Publishable Key (öffentlich, das ist bei Supabase so vorgesehen).
- Jede Tabelle MUSS Row Level Security aktiviert haben, inkl. Verlaufs-/Hilfstabellen.
  Kein neues Table ohne begleitende RLS-Policy.
- Keine echten Zugangsdaten oder API-Keys committen. `.env.example` enthält nur
  Platzhalter, echte Werte nur lokal (`.env.local`) oder als GitHub-Secrets.
- Öffentliche Selbstregistrierung bleibt deaktiviert.

## Architektur-Leitplanken

- Kein eigenes Backend/API – das Frontend spricht direkt (RLS-abgesichert) mit Supabase.
- Feature-basierte Ordnerstruktur unter `src/features/*`; geteilte, einfache
  UI-Bausteine unter `src/components`.
- Kein zusätzlicher globaler State-Manager (Redux/Zustand) ohne Rücksprache –
  Server-State über TanStack Query, Auth-Session über einen schlanken Context.
- Schema-Änderungen immer als neue Datei unter `supabase/migrations/`, bestehende
  Migrationen nie rückwirkend editieren.

## Konventionen

- Funktionale Komponenten, Hooks, kein `any`.
- Keine Abstraktion auf Vorrat – erst generalisieren, wenn ein zweiter/dritter
  konkreter Anwendungsfall existiert.
- Kommentare nur, wenn das WARUM nicht aus dem Code ersichtlich ist.
- Mobile-first: Tap-Ziele ≥ 44×44px, zuerst für schmale Viewports entwerfen.
- Formatierung über Prettier (kein Semikolon, single quotes), nicht von Hand
  gegenformatieren.

## Tests

- Für Kernlogik ohne UI (ID-/Code-Generierung, Mengen-Berechnung, Fuzzy-Match,
  Datums-Utilities) wird ein Vitest-Unit-Test erwartet.
- Kamera-/Scan-UI wird nicht end-to-end automatisiert getestet, die reine
  Decode-Logik (sofern isolierbar) schon.
- Vor "fertig"-Meldung bei UI-Änderungen: Funktion tatsächlich im Dev-Server
  ausprobieren (idealerweise mobile Ansicht), nicht nur Tests grün melden.

## Deployment

- `main` ist der einzige Branch, von dem automatisch nach GitHub Pages deployed wird.
- Migrationen werden nicht automatisch gegen Supabase ausgerollt – nach jeder neuen
  Migration in der PR-Beschreibung vermerken, welcher SQL-Befehl manuell im
  Supabase-Dashboard/CLI auszuführen ist.
- Umgebungsvariablen (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) kommen aus
  GitHub-Repository-Variablen (Settings → Secrets and variables → Actions →
  Variables), niemals hartkodiert. Beide Werte sind bewusst keine Secrets,
  siehe Abschnitt "Sicherheit" oben.

## Was NICHT ohne Rücksprache getan werden soll

- Keine neuen kostenpflichtigen Dienste oder Abhängigkeiten mit wiederkehrenden
  Kosten einführen.
- Keine neuen Features über `Aufgabenstellung_storage_app.md` hinaus (z. B. Fotos,
  Mehrbenutzer-Rollen) ohne expliziten Wunsch.
- Keine Änderung am Sharing-Modell (gemeinsamer Bestand für alle Konten) ohne
  Rücksprache.
- Kein `--no-verify`, kein Force-Push auf `main`.
