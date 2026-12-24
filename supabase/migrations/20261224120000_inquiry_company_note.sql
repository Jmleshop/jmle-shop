-- Bestellformular: Name des Geschäfts und Hinweis des Kunden (additiv, idempotent).
-- Ohne diese Spalten schreibt /api/inquiries beides ersatzweise in "notes".
ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS company TEXT;
ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS customer_note TEXT;
NOTIFY pgrst, 'reload schema';
