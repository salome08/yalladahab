-- Yalla Dahab : page de partage d'une annonce (/stay/<nom>) créée tout de suite.
-- Quand une annonce publiée est créée, modifiée, retirée ou supprimée, la base appelle la fonction
-- « share-pages » (supabase/functions/share-pages) qui lance l'action GitHub « Pages de partage ».
-- La page est en ligne 2 à 3 minutes après. À lancer après notifications.sql (même mot de passe).
-- Le script peut être relancé sans danger.

create or replace function public.share_pages_refresh()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.status <> 'published' then return null; end if;
  if tg_op = 'DELETE' and old.status <> 'published' then return null; end if;
  if tg_op = 'UPDATE' then
    if new.status <> 'published' and old.status <> 'published' then return null; end if;
    if new is not distinct from old then return null; end if;
  end if;
  perform net.http_post(
    url := 'https://ictttlerigxrpqgqpsxs.supabase.co/functions/v1/share-pages',
    body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-notify-secret', public.notify_secret())
  );
  return null;
end $$;
revoke execute on function public.share_pages_refresh() from public, anon, authenticated;

drop trigger if exists share_pages_refresh on public.listings;
create trigger share_pages_refresh after insert or update or delete on public.listings
  for each row execute function public.share_pages_refresh();
