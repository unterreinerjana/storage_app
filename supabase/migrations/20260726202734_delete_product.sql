-- "Endgültig löschen" wirkt auf Produktebene (nicht auf eine einzelne
-- Karton-Zeile), da Produkte und Lagerbestand seit der Umstellung auf
-- products/inventory getrennt sind: dasselbe Produkt kann in mehreren
-- Kartons gleichzeitig liegen. Löschen muss daher (a) alle verbleibenden
-- inventory-Zeilen dieses Produkts über alle Kartons hinweg entfernen,
-- (b) products.deleted_at setzen und (c) einen 'deleted'-Verlaufseintrag
-- schreiben - wieder atomar in einer Funktion, aus demselben Grund wie bei
-- add_inventory_item/remove_inventory_item.

create function delete_product (p_product_id uuid) returns void language plpgsql
set
  search_path = public as $$
begin
  delete from inventory where product_id = p_product_id;

  update products
  set deleted_at = now()
  where id = p_product_id and deleted_at is null;

  if not found then
    raise exception 'Produkt nicht gefunden oder bereits gelöscht.';
  end if;

  insert into inventory_events (product_id, event_type)
  values (p_product_id, 'deleted');
end;
$$;

revoke
execute on function delete_product (uuid)
from public;

grant
execute on function delete_product (uuid) to authenticated;
