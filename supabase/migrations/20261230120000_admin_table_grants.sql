-- Admin-Produktliste: "permission denied for table categories".
-- Der Server-Zugang (service_role) braucht Tabellenrechte; das ist der Supabase-Standard.
-- Kategorien sind bereits öffentlich lesbar (anon), deshalb auch für Angemeldete.
-- Idempotent, ändert und löscht keine Daten.

grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant select on table public.categories to authenticated;

-- Kontrolle: alle Zeilen müssen "true" zeigen
select c.relname as tabelle,
       has_table_privilege('service_role', c.oid, 'select') as admin_lesen,
       has_table_privilege('service_role', c.oid, 'update') as admin_aendern
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
