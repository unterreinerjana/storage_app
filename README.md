# Lager- und Kartonverwaltung

Private, mobile-first Web-App zur Verwaltung von Lagerorten (Räumen) und Kartons
inkl. Inhalt. Jeder Karton erhält eine eindeutige ID (`RAUM-NNN`) und einen
QR-Code; nach dem Scannen kann der Inhalt direkt angezeigt und bearbeitet werden.

- Anforderungen: [`Aufgabenstellung_storage_app.md`](./Aufgabenstellung_storage_app.md)
- Projektregeln für die Entwicklung: [`CLAUDE.md`](./CLAUDE.md)

## Tech-Stack

React · TypeScript · Vite · Supabase (Postgres + Auth) · PWA · GitHub Pages

## Entwicklung

```bash
npm install
npm run dev
```

## Befehle

| Befehl                 | Zweck                           |
| ---------------------- | ------------------------------- |
| `npm run dev`          | Dev-Server                      |
| `npm run build`        | Typecheck + Produktions-Build   |
| `npm run preview`      | Produktions-Build lokal ansehen |
| `npm run lint`         | ESLint                          |
| `npm run format`       | Prettier (schreibt Änderungen)  |
| `npm run format:check` | Prettier (prüft nur)            |
| `npm test`             | Tests einmalig ausführen        |
| `npm run test:watch`   | Tests im Watch-Modus            |

## Umgebungsvariablen

Siehe [`.env.example`](./.env.example). Echte Werte in eine lokale, nicht
versionierte `.env.local` eintragen (Supabase-Projekt-URL + Publishable Key aus dem
Supabase-Dashboard → Project Settings → API).

## Status

Projekt-Grundgerüst steht (Vite/React/TS/ESLint/Prettier/Vitest). Die
eigentlichen Funktionen (Räume, Kartons, QR-Scan, Suche, …) folgen schrittweise,
siehe Implementierungsplan.
