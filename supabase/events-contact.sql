-- Agenda : contact de l'organisateur (numéro WhatsApp ou lien), facultatif.
alter table public.events add column if not exists contact text;
