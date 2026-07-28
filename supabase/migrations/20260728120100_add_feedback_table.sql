-- Feedback-Liste: Wünsche/Bugs, die in der App eingetragen und nach Umsetzung
-- abgehakt werden können. Gemeinsamer Bestand wie alle anderen Fachtabellen,
-- daher keine user_id-Spalte (siehe init_schema.sql).
create table feedback (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  done_at timestamptz
);

alter table feedback enable row level security;

create policy "authenticated read" on feedback for select to authenticated using (true);

create policy "authenticated insert" on feedback for insert to authenticated
with
  check (true);

create policy "authenticated update" on feedback
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on feedback for delete to authenticated using (true);

-- "Automatically expose new tables" ist im Projekt deaktiviert (siehe
-- grant_authenticated_privileges.sql) - ohne explizites GRANT lehnt PostgREST
-- jede Anfrage schon vor der RLS-Auswertung mit "permission denied" ab.
grant select, insert, update, delete on feedback to authenticated;

revoke all on feedback
from anon;
