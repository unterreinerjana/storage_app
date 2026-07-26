-- Bisher liefen Einlagern/Entnehmen als mehrere getrennte PostgREST-Requests
-- vom Client aus (z.B. Produkt anlegen, dann Bestand lesen, dann Bestand
-- schreiben, dann Verlaufs-Eintrag schreiben) - jeder für sich ein eigenes
-- Commit. Schlug einer dieser Schritte fehl, konnte ein bereits geänderter
-- Bestand ohne passenden inventory_events-Eintrag zurückbleiben (oder
-- umgekehrt). Diese Migration verlagert beide Abläufe je in eine einzige
-- Postgres-Funktion, sodass Bestandsänderung und Verlaufs-Eintrag innerhalb
-- derselben Transaktion stehen: schlägt ein Teil fehl, wird die gesamte
-- Funktion zurückgerollt.
--
-- Beide Funktionen laufen bewusst als security invoker (Standard, kein
-- "security definer"): `authenticated` hat bereits alle nötigen Grants auf
-- products/inventory/inventory_events (siehe vorherige Migration), eine
-- Rechteausweitung ist hier nicht nötig.

create function add_inventory_item (
  p_box_id text,
  p_quantity integer,
  p_product_id uuid default null,
  p_new_product_name text default null,
  p_new_product_category_id uuid default null,
  p_new_product_note text default null
) returns uuid language plpgsql
set
  search_path = public as $$
declare
  v_product_id uuid;
  v_existing_quantity integer;
begin
  if p_quantity <= 0 then
    raise exception 'Menge muss größer als 0 sein.';
  end if;

  if p_product_id is null and p_new_product_name is null then
    raise exception 'Entweder p_product_id oder p_new_product_name muss angegeben werden.';
  end if;

  if p_product_id is not null then
    v_product_id := p_product_id;
  else
    insert into products (name, category_id, note)
    values (p_new_product_name, p_new_product_category_id, p_new_product_note)
    returning id into v_product_id;
  end if;

  select quantity into v_existing_quantity
  from inventory
  where product_id = v_product_id and box_id = p_box_id;

  insert into inventory (product_id, box_id, quantity)
  values (v_product_id, p_box_id, coalesce(v_existing_quantity, 0) + p_quantity)
  on conflict (product_id, box_id)
  do update set quantity = coalesce(v_existing_quantity, 0) + p_quantity;

  insert into inventory_events (product_id, event_type, box_id, quantity_delta)
  values (v_product_id, 'added', p_box_id, p_quantity);

  return v_product_id;
end;
$$;

create function remove_inventory_item (p_box_id text, p_product_id uuid, p_quantity integer) returns void language plpgsql
set
  search_path = public as $$
declare
  v_current_quantity integer;
  v_removed integer;
begin
  if p_quantity <= 0 then
    raise exception 'Menge muss größer als 0 sein.';
  end if;

  -- Sperrt die Zeile für die Dauer der Transaktion, damit zwei gleichzeitige
  -- Entnahmen nicht denselben (veralteten) Bestand lesen.
  select quantity into v_current_quantity
  from inventory
  where product_id = p_product_id and box_id = p_box_id
  for update;

  if v_current_quantity is null then
    raise exception 'Kein Lagerbestand für dieses Produkt in diesem Karton gefunden.';
  end if;

  v_removed := least(p_quantity, v_current_quantity);

  if v_removed >= v_current_quantity then
    delete from inventory where product_id = p_product_id and box_id = p_box_id;
  else
    update inventory
    set quantity = v_current_quantity - v_removed
    where product_id = p_product_id and box_id = p_box_id;
  end if;

  insert into inventory_events (product_id, event_type, box_id, quantity_delta)
  values (p_product_id, 'removed', p_box_id, -v_removed);
end;
$$;

-- Standardmäßig bekommt PUBLIC (also auch anon) bei Postgres automatisch
-- EXECUTE auf neue Funktionen - das hier explizit zurücknehmen und nur an
-- authenticated vergeben, analog zur vorherigen GRANT-Migration.
revoke
execute on function add_inventory_item (text, integer, uuid, text, uuid, text)
from public;

revoke
execute on function remove_inventory_item (text, uuid, integer)
from public;

grant
execute on function add_inventory_item (text, integer, uuid, text, uuid, text) to authenticated;

grant
execute on function remove_inventory_item (text, uuid, integer) to authenticated;
