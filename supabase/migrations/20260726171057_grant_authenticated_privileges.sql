-- Follow-up zur Initialmigration: explizite GRANT-Rechte für die Rolle
-- `authenticated`. Da "Automatically expose new tables" beim Anlegen des
-- Supabase-Projekts bewusst deaktiviert wurde, vergibt Supabase für per SQL
-- angelegte Tabellen/Views/Funktionen keine automatischen Grants - RLS-Policies
-- allein reichen dafür nicht, da GRANT-Rechte der Postgres-Berechtigung
-- vorgelagert sind: fehlt der Grant, wird eine Anfrage bereits davor mit
-- "permission denied" (von PostgREST als 403 durchgereicht) abgelehnt, bevor
-- überhaupt eine Policy ausgewertet wird.
--
-- Diese Migration vergibt nur, was tatsächlich gebraucht wird: je Tabelle exakt
-- die Operationen, für die auch eine RLS-Policy existiert (siehe Initialmigration).

-- Ohne USAGE auf dem Schema kann `authenticated` keines der folgenden Objekte
-- referenzieren - unabhängig von einzelnen Tabellen- oder Funktions-Grants.
grant usage on schema public to authenticated;

-- Volles CRUD, deckungsgleich mit den vier Policies je Tabelle.
grant select, insert, update, delete on rooms to authenticated;

grant select, insert, update, delete on boxes to authenticated;

grant select, insert, update, delete on categories to authenticated;

grant select, insert, update, delete on products to authenticated;

grant select, insert, update, delete on inventory to authenticated;

-- Nur select/insert, deckungsgleich mit den Policies: inventory_events bleibt
-- absichtlich append-only, auch auf Grant-Ebene (kein update/delete-Grant).
grant select, insert on inventory_events to authenticated;

-- room_box_counters erhält bewusst KEINEN Grant: nur über next_box_id()
-- (security definer) erreichbar, siehe Initialmigration.

-- Lesezugriff auf die abgeleitete Verlaufs-View.
grant select on box_former_contents to authenticated;

-- Erneut mit der exakten Signatur, damit diese Migration die vollständigen
-- Rechte für `authenticated` eigenständig dokumentiert (die Funktion selbst
-- und ihr ursprünglicher Grant bestehen bereits seit der Initialmigration).
grant
execute on function next_box_id (uuid, text) to authenticated;

-- anon bekommt auf keines der Fachobjekte Zugriff.
revoke all on rooms, boxes, categories, products, inventory, inventory_events, room_box_counters
from anon;

revoke all on box_former_contents
from anon;

revoke
execute on function next_box_id (uuid, text)
from anon;
