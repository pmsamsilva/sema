-- Migração aditiva: substitui a senha única do painel por login individual
-- com usuários e níveis de acesso (admin / edição / visualização).
--
-- IMPORTANTE: rode este arquivo (e depois supabase/seed_usuarios.sql) ANTES
-- de publicar a nova versão do código — sem a tabela "usuarios" ninguém
-- consegue fazer login. A variável de ambiente ACCESS_PASSWORD deixa de ser
-- usada; veja o README para as novas variáveis (SUPABASE_JWT_SECRET e
-- SUPABASE_SERVICE_ROLE_KEY).

create table if not exists public.usuarios (
  id uuid primary key default gen_random_uuid(),
  usuario text not null unique,
  senha_hash text not null,
  nome_exibicao text not null,
  nivel_acesso text not null default 'visualizacao'
    check (nivel_acesso in ('admin', 'edicao', 'visualizacao')),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  criado_por uuid references public.usuarios(id)
);

alter table public.processos
  add column if not exists ultima_alteracao_por text,
  add column if not exists ultima_alteracao_em timestamptz;

-- Passa a gravar autoria/data a cada UPDATE em "processos", lendo o nome de
-- exibição do JWT autenticado da requisição (não pode ser forjado pelo
-- cliente, já que o token é assinado pelo servidor no login).
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  new.ultima_alteracao_em = now();
  new.ultima_alteracao_por = coalesce(
    current_setting('request.jwt.claims', true)::json ->> 'nome_exibicao',
    new.ultima_alteracao_por
  );
  return new;
end;
$$ language plpgsql;

-- Substitui as políticas de acesso público (senha única) por regras por
-- nível de acesso. A partir daqui, ler/gravar em "processos" exige um JWT
-- autenticado emitido pelo login do painel.
drop policy if exists "Acesso público de leitura" on public.processos;
drop policy if exists "Acesso público de escrita" on public.processos;
drop policy if exists "Acesso público de atualização" on public.processos;
drop policy if exists "Leitura para usuários autenticados" on public.processos;
drop policy if exists "Inserção para admin e edição" on public.processos;
drop policy if exists "Atualização para admin e edição" on public.processos;

create policy "Leitura para usuários autenticados"
  on public.processos for select
  using (auth.role() = 'authenticated');

create policy "Inserção para admin e edição"
  on public.processos for insert
  with check (auth.jwt() ->> 'nivel_acesso' in ('admin', 'edicao'));

create policy "Atualização para admin e edição"
  on public.processos for update
  using (auth.jwt() ->> 'nivel_acesso' in ('admin', 'edicao'))
  with check (auth.jwt() ->> 'nivel_acesso' in ('admin', 'edicao'));

alter table public.usuarios enable row level security;

drop policy if exists "Leitura própria ou admin" on public.usuarios;
create policy "Leitura própria ou admin"
  on public.usuarios for select
  using (auth.jwt() ->> 'nivel_acesso' = 'admin' or id = auth.uid());

drop policy if exists "Somente admin cria usuários" on public.usuarios;
create policy "Somente admin cria usuários"
  on public.usuarios for insert
  with check (auth.jwt() ->> 'nivel_acesso' = 'admin');

drop policy if exists "Somente admin atualiza usuários" on public.usuarios;
create policy "Somente admin atualiza usuários"
  on public.usuarios for update
  using (auth.jwt() ->> 'nivel_acesso' = 'admin')
  with check (auth.jwt() ->> 'nivel_acesso' = 'admin');
