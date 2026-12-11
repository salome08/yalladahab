-- Agenda : soirées qui reviennent chaque semaine (ex. « chaque jeudi »).
-- À lancer une seule fois dans Supabase > SQL Editor. Sans risque : ne supprime rien.

alter table public.events add column if not exists repeat_weekly boolean not null default false;
alter table public.events add column if not exists repeat_until date;

-- La catégorie reste libre (party, music, dance, karaoke, quiz, yoga, diving, market, workshop, other).
