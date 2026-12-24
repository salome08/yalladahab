-- « Le prix change selon la saison » (facultatif) : affiche « à partir de » devant le prix
-- et une phrase qui invite à écrire à l'hôte pour ses dates.
alter table public.listings add column if not exists price_seasonal boolean not null default false;
