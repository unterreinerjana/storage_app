# Supabase-Setup

Migrationen in `migrations/` werden **nicht automatisch** ausgerollt. Nach dem
Anlegen des Supabase-Projekts (EU-Region empfohlen) einmalig manuell einspielen:

## Schema

- **Dashboard:** Inhalt der jeweiligen `.sql`-Datei in den SQL-Editor
  (Supabase-Dashboard → SQL Editor) einfügen und ausführen.
- **Oder per CLI:** `supabase link` + `supabase db push` (Supabase CLI muss
  lokal installiert sein).

Neue Migrationen kommen als weitere, aufsteigend nummerierte Datei dazu –
bestehende Dateien werden nicht nachträglich verändert.

## Auth (einmalig, manuell im Dashboard)

1. **Authentication → Providers → Email**: "Allow new users to sign up"
   deaktivieren (kein öffentliches Self-Signup, siehe `CLAUDE.md`).
2. **Authentication → Users → Add user**: die 1–wenigen Konten anlegen,
   "Auto Confirm User" aktivieren.
3. Projekt-URL und Publishable Key aus **Project Settings → API** in die lokale
   `.env.local` eintragen (siehe `.env.example` im Projekt-Root).
