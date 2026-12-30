-- Größen (50 g / 100 g / 200 g): Jede Größe ist ein eigener Artikel mit eigenem
-- Preis, Gewicht und Bestand; size_group verbindet die Artikel miteinander.
-- Idempotent, ändert und löscht keine vorhandenen Daten.

alter table public.products add column if not exists size_group uuid;
create index if not exists products_size_group_idx
  on public.products (size_group) where size_group is not null;

-- Öffentlich sichtbar ist nur die Zuordnung veröffentlichter Artikel.
create or replace view public.product_size_groups as
  select id, size_group
  from public.products
  where size_group is not null
    and deleted_at is null
    and (status is null or status = 'published');

revoke all on public.product_size_groups from anon, authenticated;
grant select on public.product_size_groups to anon, authenticated, service_role;

notify pgrst, 'reload schema';
