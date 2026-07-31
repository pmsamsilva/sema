-- Schema para o painel de acompanhamento de contratações/licitações da SEMA
-- Execute este script inteiro no SQL Editor do Supabase (painel do projeto > SQL Editor > New query)
--
-- Se você já tem uma tabela "processos" criada por uma versão anterior deste
-- painel, NÃO rode este arquivo de novo — rode em ordem os arquivos em
-- supabase/migrations/ que ainda não executou (eles são aditivos e não
-- apagam dados). Este arquivo serve para começar um projeto do zero.
--
-- Este schema já inclui:
--  - os campos modalidade_tramite, categoria_prazo, data_provocacao e
--    checklist_documentos (fluxo da IN SEAD nº 17/2021);
--  - a tabela "usuarios" e o controle de acesso por nível (admin/edição/
--    visualização), com RLS aplicada tanto em "usuarios" quanto em
--    "processos" — ver supabase/migrations/004_usuarios_auth.sql para os
--    detalhes e para o passo a passo de configuração do login.

create extension if not exists "pgcrypto";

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

create table if not exists public.processos (
  id uuid primary key default gen_random_uuid(),
  grupo_despesa text not null,
  objeto text not null,
  fonte_recurso int not null default 1,
  previsao_valor numeric not null default 0,
  responsavel text,
  prioridade text not null default 'Média' check (prioridade in ('Alta', 'Média', 'Baixa')),
  etapa_idx int not null default 0 check (etapa_idx between 0 and 9),
  numero_sei text,
  link_sei text,
  sei_abertura date,
  sei_etp text,
  sei_tr text,
  observacoes text,
  modalidade_tramite text not null default 'Não classificado'
    check (modalidade_tramite in ('Direto pela Secretaria', 'Via SEAD', 'Não classificado')),
  categoria_prazo text check (categoria_prazo in ('I', 'II', 'III', 'IV', 'V', 'VI')),
  data_provocacao date,
  checklist_documentos jsonb not null default '{}'::jsonb,
  ultima_alteracao_por text,
  ultima_alteracao_em timestamptz,
  updated_at timestamptz not null default now()
);

-- Atualiza updated_at e registra quem fez a última alteração (lido do JWT da
-- requisição autenticada — não pode ser forjado pelo cliente).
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

drop trigger if exists trg_processos_updated_at on public.processos;
create trigger trg_processos_updated_at
  before update on public.processos
  for each row
  execute function public.set_updated_at();

-- RLS de "processos": leitura para qualquer usuário autenticado (qualquer
-- nível de acesso); escrita apenas para admin e edição.
alter table public.processos enable row level security;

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

-- RLS de "usuarios": qualquer usuário autenticado vê a própria linha; só
-- admin vê/cria/edita todos. Nunca há política de DELETE — usuários são
-- apenas desativados (ativo = false), nunca apagados.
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

-- Habilita Realtime para a tabela de processos (necessário para múltiplos
-- usuários verem as edições uns dos outros em tempo real)
alter publication supabase_realtime add table public.processos;
