-- ============================================================
-- Terra Viva Agropecuária — esquema do Supabase
-- Rode uma vez no SQL Editor do projeto.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Administradores da loja ----------
create table if not exists public.admins (
  email text primary key,
  criado_em timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins leem o proprio email" on public.admins;
create policy "admins leem o proprio email"
on public.admins for select
to authenticated
using (lower(email) = lower(auth.jwt() ->> 'email'));

-- ---------- Produtos ----------
create table if not exists public.produtos (
  id uuid primary key default gen_random_uuid(),
  loja text not null default 'terra-viva',
  slug text not null,
  nome text not null,
  marca text not null default '',
  categoria text not null,
  descricao text not null default '',
  preco numeric(10, 2) not null check (preco >= 0),
  unidade text not null default '',
  imagem text not null default '',
  destaque boolean not null default false,
  disponivel boolean not null default true,
  ordem integer not null default 0,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint produtos_loja_slug_unicos unique (loja, slug)
);

create index if not exists produtos_loja_ordem_idx on public.produtos (loja, ordem);

-- Mantém atualizado_em sozinho.
create or replace function public.marcar_atualizado_em()
returns trigger
language plpgsql
as $$
begin
  new.atualizado_em = now();
  return new;
end;
$$;

drop trigger if exists produtos_atualizado_em on public.produtos;
create trigger produtos_atualizado_em
before update on public.produtos
for each row execute function public.marcar_atualizado_em();

-- ---------- RLS dos produtos ----------
alter table public.produtos enable row level security;

-- Qualquer visitante lê só o que está disponível.
drop policy if exists "produtos leitura publica" on public.produtos;
create policy "produtos leitura publica"
on public.produtos for select
to anon, authenticated
using (disponivel = true);

-- O admin logado lê tudo (inclusive indisponíveis).
drop policy if exists "produtos admin leitura" on public.produtos;
create policy "produtos admin leitura"
on public.produtos for select
to authenticated
using (
  exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);

-- O admin logado cria, edita e exclui.
drop policy if exists "produtos admin escrita" on public.produtos;
create policy "produtos admin escrita"
on public.produtos for all
to authenticated
using (
  exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
)
with check (
  exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);

-- ---------- Permissões da API ----------
-- Projetos novos do Supabase não concedem acesso às tabelas criadas por SQL.
-- Sem estes grants a RLS nem é avaliada: a API responde "permission denied".
grant usage on schema public to anon, authenticated;
grant select on public.produtos to anon;
grant select, insert, update, delete on public.produtos to authenticated;
grant select on public.admins to authenticated;

-- ---------- Bucket de imagens ----------
insert into storage.buckets (id, name, public)
values ('produtos', 'produtos', true)
on conflict (id) do update set public = true;

drop policy if exists "imagens leitura publica" on storage.objects;
create policy "imagens leitura publica"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'produtos');

drop policy if exists "imagens admin insere" on storage.objects;
create policy "imagens admin insere"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'produtos'
  and exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);

drop policy if exists "imagens admin atualiza" on storage.objects;
create policy "imagens admin atualiza"
on storage.objects for update
to authenticated
using (
  bucket_id = 'produtos'
  and exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
)
with check (
  bucket_id = 'produtos'
  and exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);

drop policy if exists "imagens admin apaga" on storage.objects;
create policy "imagens admin apaga"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'produtos'
  and exists (
    select 1
    from public.admins a
    where lower(a.email) = lower(auth.jwt() ->> 'email')
  )
);

-- ============================================================
-- Depois de rodar:
-- 1. Authentication -> Users -> Add user (e-mail + senha, confirme o usuário).
-- 2. Troque o e-mail abaixo pelo mesmo e-mail do usuário e rode esta linha:
--
-- insert into public.admins (email)
-- values ('dono@terravivaagro.com.br')
-- on conflict (email) do nothing;
--
-- 3. Rode `supabase/seed.sql` para carregar os produtos de exemplo.
-- ============================================================
