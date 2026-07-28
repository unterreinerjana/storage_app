-- Kartons sollen löschbar sein, auch wenn sie bereits Verlaufseinträge haben
-- (praktisch jeder Karton, sobald einmal etwas ein-/ausgelagert wurde). Der
-- Verlauf selbst bleibt bestehen (append-only), verliert beim Löschen des
-- referenzierten Kartons aber nur die Referenz (Spalten sind bereits nullable).
-- historyApi.ts lädt Boxen ohnehin separat und behandelt fehlende Treffer
-- schon defensiv (boxLabel ?? null), daher keine Anpassung im Frontend nötig.
alter table inventory_events
drop constraint inventory_events_box_id_fkey,
add constraint inventory_events_box_id_fkey foreign key (box_id) references boxes (id) on delete set null;

alter table inventory_events
drop constraint inventory_events_from_box_id_fkey,
add constraint inventory_events_from_box_id_fkey foreign key (from_box_id) references boxes (id) on delete set null;

alter table inventory_events
drop constraint inventory_events_to_box_id_fkey,
add constraint inventory_events_to_box_id_fkey foreign key (to_box_id) references boxes (id) on delete set null;
