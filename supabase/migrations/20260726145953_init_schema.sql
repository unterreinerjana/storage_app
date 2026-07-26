-- Initiales Schema: Räume, Kartons, Produktstammdaten, Lagerbestand, Verlauf.
--
-- Produktstammdaten (products) und Lagerbestand (inventory) sind bewusst getrennt:
-- Dasselbe Produkt kann gleichzeitig in mehreren Kartons liegen (mehrere inventory-
-- Zeilen je product_id), ohne dass Name/Kategorie/Notiz je Karton dupliziert werden.
-- Teilentnahmen/-umlagerungen ändern nur inventory-Zeilen, nie products.
--
-- Gemeinsamer Bestand: alle authentifizierten Konten teilen dieselben Daten,
-- daher keine user_id-Eigentümerspalte auf den Fachtabellen (siehe Plan Abschnitt 2/6).

create table rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique, -- Präfix für Karton-IDs, z.B. "KELLER"
  created_at timestamptz not null default now()
);

create table boxes (
  id text primary key, -- menschenlesbare eindeutige ID, z.B. "KELLER-001" = QR-Code-Inhalt
  room_id uuid not null references rooms (id),
  label text not null,
  location_detail text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- Produktstammdaten: Name, Kategorie, Notiz. Kein Bezug zu einem konkreten Karton
-- und bewusst kein unique(name) - "Schlafsack" darf mehrfach als eigenes Produkt
-- existieren; die Vorschlags-Logik beim Einlagern (Fuzzy-Match) schlägt trotzdem
-- vor, ein bestehendes Produkt wiederzuverwenden statt ein neues anzulegen.
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category_id uuid not null references categories (id),
  note text,
  deleted_at timestamptz, -- Soft-Delete für "endgültig löschen"; NULL = nicht gelöscht
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Aktueller Lagerbestand: eine Zeile je (Produkt, Karton) mit positiver Menge.
-- Erreicht die Menge 0, wird die Zeile gelöscht (nicht auf 0 gesetzt) - der
-- eigentliche Verlauf lebt in inventory_events, nicht in einer 0-Mengen-Zeile.
create table inventory (
  product_id uuid not null references products (id),
  box_id text not null references boxes (id),
  quantity integer not null check (quantity > 0),
  updated_at timestamptz not null default now(),
  primary key (product_id, box_id)
);

-- Verlauf: Einlagerungen, Entnahmen, Umlagerungen, Korrekturen, endgültige
-- Löschungen. Bewusst append-only (siehe RLS-Policies unten) und mit einem
-- Shape-Check pro event_type, damit die Spaltenbelegung konsistent bleibt.
create table inventory_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products (id),
  event_type text not null check (
    event_type in ('added', 'removed', 'moved', 'corrected', 'deleted')
  ),
  box_id text references boxes (id), -- bei added/removed/corrected
  from_box_id text references boxes (id), -- nur bei 'moved'
  to_box_id text references boxes (id), -- nur bei 'moved'
  quantity_delta integer, -- vorzeichenbehaftete Mengenänderung, falls zutreffend
  note text,
  created_at timestamptz not null default now(),
  constraint inventory_events_shape_check check (
    (
      event_type = 'moved'
      and box_id is null
      and from_box_id is not null
      and to_box_id is not null
    )
    or (
      event_type = 'deleted'
      and box_id is null
      and from_box_id is null
      and to_box_id is null
    )
    or (
      event_type in ('added', 'removed', 'corrected')
      and box_id is not null
      and from_box_id is null
      and to_box_id is null
    )
  )
);

create index products_category_id_idx on products (category_id);
create index inventory_box_id_idx on inventory (box_id);
create index inventory_events_product_id_idx on inventory_events (product_id);
create index inventory_events_box_id_idx on inventory_events (box_id);
create index inventory_events_from_box_id_idx on inventory_events (from_box_id);
create index inventory_events_to_box_id_idx on inventory_events (to_box_id);
create index boxes_room_id_idx on boxes (room_id);

-- Produkte, die frueher in einem Karton lagen (inventory_events-Aktivitaet in
-- diesem Karton), aber aktuell dort keinen Lagerbestand mehr haben. Deckt sowohl
-- die "frueher enthalten"-Liste eines einzelnen Kartons als auch die globale
-- Uebersicht "alle derzeit entnommenen Gegenstaende" ab (ohne box_id-Filter).
-- security_invoker: die View respektiert die RLS-Policies der aufrufenden Rolle,
-- nicht die des View-Erstellers.
create view box_former_contents
with (security_invoker = true) as
select distinct
  history.box_id,
  history.product_id
from (
  select box_id, product_id
  from inventory_events
  where box_id is not null
    and event_type in ('added', 'removed', 'corrected')
  union
  select from_box_id as box_id, product_id
  from inventory_events
  where from_box_id is not null
    and event_type = 'moved'
) history
where not exists (
  select 1
  from inventory inv
  where inv.box_id = history.box_id
    and inv.product_id = history.product_id
)
and exists (
  select 1
  from products p
  where p.id = history.product_id
    and p.deleted_at is null
);

-- updated_at automatisch nachführen
create function set_updated_at () returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger boxes_set_updated_at before update on boxes for each row
execute function set_updated_at ();

create trigger products_set_updated_at before update on products for each row
execute function set_updated_at ();

create trigger inventory_set_updated_at before update on inventory for each row
execute function set_updated_at ();

-- Fortlaufende Box-Nummer pro Raum, atomar vergeben (verhindert doppelte IDs
-- bei gleichzeitigem Anlegen). Nur über die Funktion erreichbar, siehe RLS unten.
create table room_box_counters (
  room_id uuid primary key references rooms (id),
  last_number integer not null default 0
);

create function next_box_id (p_room_id uuid, p_room_code text) returns text language plpgsql security definer
set
  search_path = public as $$
declare
  v_number integer;
begin
  insert into room_box_counters (room_id, last_number)
  values (p_room_id, 1)
  on conflict (room_id) do update set last_number = room_box_counters.last_number + 1
  returning last_number into v_number;

  return p_room_code || '-' || lpad(v_number::text, 3, '0');
end;
$$;

grant
execute on function next_box_id (uuid, text) to authenticated;

-- Row Level Security: gemeinsamer Bestand, kein Self-Signup (siehe Plan Abschnitt 4).
-- Jede Tabelle hat RLS aktiviert; Policies prüfen nur "eingeloggt oder nicht".
alter table rooms enable row level security;

alter table boxes enable row level security;

alter table categories enable row level security;

alter table products enable row level security;

alter table inventory enable row level security;

alter table inventory_events enable row level security;

alter table room_box_counters enable row level security;

-- room_box_counters bekommt bewusst KEINE Policies: nur über next_box_id()
-- (security definer) erreichbar, nicht direkt per Tabellenzugriff.

create policy "authenticated read" on rooms for select to authenticated using (true);

create policy "authenticated insert" on rooms for insert to authenticated
with
  check (true);

create policy "authenticated update" on rooms
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on rooms for delete to authenticated using (true);

create policy "authenticated read" on boxes for select to authenticated using (true);

create policy "authenticated insert" on boxes for insert to authenticated
with
  check (true);

create policy "authenticated update" on boxes
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on boxes for delete to authenticated using (true);

create policy "authenticated read" on categories for select to authenticated using (true);

create policy "authenticated insert" on categories for insert to authenticated
with
  check (true);

create policy "authenticated update" on categories
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on categories for delete to authenticated using (true);

create policy "authenticated read" on products for select to authenticated using (true);

create policy "authenticated insert" on products for insert to authenticated
with
  check (true);

create policy "authenticated update" on products
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on products for delete to authenticated using (true);

create policy "authenticated read" on inventory for select to authenticated using (true);

create policy "authenticated insert" on inventory for insert to authenticated
with
  check (true);

create policy "authenticated update" on inventory
for update
  to authenticated using (true)
with
  check (true);

create policy "authenticated delete" on inventory for delete to authenticated using (true);

-- Verlauf ist bewusst unveränderlich: nur select/insert, kein update/delete.
create policy "authenticated read" on inventory_events for select to authenticated using (true);

create policy "authenticated insert" on inventory_events for insert to authenticated
with
  check (true);
