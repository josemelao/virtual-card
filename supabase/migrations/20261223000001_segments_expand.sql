-- Novos segmentos: serviços digitais/criadores e autônomos a domicílio.
alter table public.cards drop constraint if exists cards_segment_check;
alter table public.cards add constraint cards_segment_check
  check (segment in ('beauty', 'services', 'food', 'digital', 'independent', 'other'));

alter table public.card_publications drop constraint if exists card_publications_segment_check;
alter table public.card_publications add constraint card_publications_segment_check
  check (segment in ('beauty', 'services', 'food', 'digital', 'independent', 'other'));
