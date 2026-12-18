-- Versão web pública do cartão.
-- Um cartão pode ter no máximo uma publicação (snapshot validado) com endereço único.
-- O rascunho continua em public.cards; a página pública lê somente este snapshot.

create table public.card_publications (
  card_id uuid primary key references public.cards (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  slug text not null,
  segment text not null check (segment in ('beauty', 'services', 'food', 'other')),
  family_key text not null check (char_length(family_key) between 1 and 40),
  finish_key text not null check (char_length(finish_key) between 1 and 40),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  published_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint card_publications_slug_format check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$')
);

-- Endereço único sem diferenciar maiúsculas/minúsculas (o formato já exige minúsculas).
create unique index card_publications_slug_key on public.card_publications (lower(slug));
create index card_publications_user_idx on public.card_publications (user_id);

alter table public.card_publications enable row level security;

-- O dono enxerga e gerencia apenas publicações de cartões que são seus.
create policy "card_publications_select_own"
  on public.card_publications for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cards c
      where c.id = card_publications.card_id and c.user_id = (select auth.uid())
    )
  );

create policy "card_publications_insert_own"
  on public.card_publications for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cards c
      where c.id = card_publications.card_id and c.user_id = (select auth.uid())
    )
  );

create policy "card_publications_update_own"
  on public.card_publications for update
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cards c
      where c.id = card_publications.card_id and c.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cards c
      where c.id = card_publications.card_id and c.user_id = (select auth.uid())
    )
  );

create policy "card_publications_delete_own"
  on public.card_publications for delete
  to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.cards c
      where c.id = card_publications.card_id and c.user_id = (select auth.uid())
    )
  );

revoke all on public.card_publications from anon;
grant select, insert, update, delete on public.card_publications to authenticated;

create trigger card_publications_touch_updated_at
  before update on public.card_publications
  for each row execute function public.touch_updated_at();

-- Mantém user_id coerente com o dono do cartão mesmo se alguém tentar inserir via API.
create or replace function public.card_publications_set_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select c.user_id into new.user_id from public.cards c where c.id = new.card_id;
  if new.user_id is null then
    raise exception 'card_not_found' using errcode = 'foreign_key_violation';
  end if;
  return new;
end;
$$;

create trigger card_publications_set_owner
  before insert or update of card_id on public.card_publications
  for each row execute function public.card_publications_set_owner();
