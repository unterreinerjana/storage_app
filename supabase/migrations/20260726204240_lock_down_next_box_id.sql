-- Beim RLS-Smoke-Test aufgefallen: next_box_id() stammt aus der Initial-
-- migration, von bevor in diesem Projekt konsequent das PUBLIC-Execute-Grant
-- zurückgenommen wurde (siehe atomic_inventory_mutations.sql / delete_product.sql).
-- Postgres vergibt EXECUTE auf neue Funktionen standardmäßig an PUBLIC, next_box_id
-- ist zusätzlich "security definer" - anon konnte die Funktion also mit einer
-- beliebigen room_id aufrufen und damit echte Schreibzugriffe auf
-- room_box_counters auslösen (mit einer gültigen room_id auch erfolgreich),
-- obwohl anon keinerlei Grant auf rooms/boxes/room_box_counters selbst hat.
--
-- Test, der das aufgedeckt hat (nur mit dem öffentlichen anon-Key, ohne
-- eingeloggte Session):
--   POST .../rest/v1/rpc/next_box_id  ->  409 (FK-Verletzung durch absichtlich
--   ungültige room_id) statt 401/permission denied - die Funktion lief also an,
--   statt am fehlenden Recht zu scheitern.

revoke
execute on function next_box_id (uuid, text)
from public;

grant
execute on function next_box_id (uuid, text) to authenticated;
