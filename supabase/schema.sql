-- Schema para o painel de acompanhamento de contratações/licitações da SEMA
-- Execute este script inteiro no SQL Editor do Supabase (painel do projeto > SQL Editor > New query)
--
-- Se você já tem uma tabela "processos" criada por uma versão anterior deste
-- painel, NÃO rode este arquivo de novo (o "create table if not exists" não
-- adiciona colunas em tabela existente) — use
-- supabase/migrations/002_tramite_prazo.sql em vez disso.
--
-- Os campos modalidade_tramite, categoria_prazo, data_provocacao e
-- checklist_documentos implementam o fluxo da Instrução Normativa SEAD nº
-- 17/2021 (Prefeitura de Sorocaba).

create extension if not exists "pgcrypto";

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
  updated_at timestamptz not null default now()
);

-- Atualiza updated_at automaticamente a cada edição
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_processos_updated_at on public.processos;
create trigger trg_processos_updated_at
  before update on public.processos
  for each row
  execute function public.set_updated_at();

-- Habilita Row Level Security. Como o acesso é controlado por senha única na
-- aplicação (não por login individual do Supabase Auth), liberamos leitura e
-- escrita para a chave anon/public — a proteção real fica na tela de senha.
alter table public.processos enable row level security;

drop policy if exists "Acesso público de leitura" on public.processos;
create policy "Acesso público de leitura"
  on public.processos for select
  using (true);

drop policy if exists "Acesso público de escrita" on public.processos;
create policy "Acesso público de escrita"
  on public.processos for insert
  with check (true);

drop policy if exists "Acesso público de atualização" on public.processos;
create policy "Acesso público de atualização"
  on public.processos for update
  using (true)
  with check (true);

-- Habilita Realtime para a tabela (necessário para múltiplos usuários verem
-- as edições uns dos outros em tempo real)
alter publication supabase_realtime add table public.processos;
