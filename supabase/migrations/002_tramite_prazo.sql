-- Migração aditiva: incorpora as regras de trâmite e prazo da Instrução
-- Normativa SEAD nº 17/2021 (Prefeitura de Sorocaba) à tabela "processos" já
-- existente. Execute no SQL Editor do Supabase do seu projeto (não recria a
-- tabela, apenas adiciona colunas novas — nenhum dado existente é alterado).

alter table public.processos
  add column if not exists modalidade_tramite text not null default 'Não classificado';

alter table public.processos
  drop constraint if exists processos_modalidade_tramite_check;
alter table public.processos
  add constraint processos_modalidade_tramite_check
    check (modalidade_tramite in ('Direto pela Secretaria', 'Via SEAD', 'Não classificado'));

alter table public.processos
  add column if not exists categoria_prazo text;

alter table public.processos
  drop constraint if exists processos_categoria_prazo_check;
alter table public.processos
  add constraint processos_categoria_prazo_check
    check (categoria_prazo in ('I', 'II', 'III', 'IV', 'V', 'VI'));

alter table public.processos
  add column if not exists data_provocacao date;

alter table public.processos
  add column if not exists checklist_documentos jsonb not null default '{}'::jsonb;
