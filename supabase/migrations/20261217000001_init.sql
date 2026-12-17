-- Cartão do Bairro — esquema inicial
-- Perfis, cartões (documento JSON validado na aplicação), limites e bucket privado de imagens.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Perfis
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Cria o perfil automaticamente quando uma conta nasce.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Cartões
-- ---------------------------------------------------------------------------
create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  segment text not null check (segment in ('beauty', 'services', 'food', 'other')),
  family_key text not null check (char_length(family_key) between 1 and 40),
  finish_key text not null check (char_length(finish_key) between 1 and 40),
  content jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index cards_user_updated_idx on public.cards (user_id, updated_at desc);

alter table public.cards enable row level security;

create policy "cards_select_own"
  on public.cards for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "cards_insert_own"
  on public.cards for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "cards_update_own"
  on public.cards for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "cards_delete_own"
  on public.cards for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.cards from anon;
grant select, insert, update, delete on public.cards to authenticated;

create trigger cards_touch_updated_at
  before update on public.cards
  for each row execute function public.touch_updated_at();

-- Limite de 20 cartões por conta (proteção contra abuso; a interface também valida).
create or replace function public.enforce_card_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.cards where user_id = new.user_id) >= 20 then
    raise exception 'card_limit_reached' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger cards_enforce_limit
  before insert on public.cards
  for each row execute function public.enforce_card_limit();

-- ---------------------------------------------------------------------------
-- Bucket privado de imagens
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-assets', 'card-assets', false, 5242880, array['image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "card_assets_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'card-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "card_assets_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'card-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "card_assets_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'card-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'card-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "card_assets_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'card-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
