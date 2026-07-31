# Painel de Contratações — SEMA (Prefeitura de Sorocaba)

Sistema web para acompanhar o andamento de contratações/licitações da
Secretaria do Meio Ambiente e Sustentabilidade (SEMA), com múltiplos usuários
editando os mesmos dados em tempo real.

**Stack:** Next.js (App Router) + TypeScript + Supabase (Postgres + Realtime) + Vercel.

---

## 1. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (se ainda não tiver um).
2. Abra **SQL Editor** → **New query**, cole o conteúdo de `supabase/schema.sql`
   e execute. Isso cria a tabela `processos`, o trigger que atualiza
   `updated_at` automaticamente, as políticas de acesso e habilita o Realtime
   para a tabela.
3. Ainda no SQL Editor, execute `supabase/seed.sql` para popular a tabela com
   os 32 processos iniciais (todos começam na etapa "Planejamento (DFD)").
4. Vá em **Project Settings → API** e copie:
   - **Project URL** → variável `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → variável `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> Observação sobre segurança: o acesso ao Supabase é liberado para a chave
> anon (leitura e escrita) porque o sistema não usa login individual do
> Supabase Auth — a proteção é a senha única da aplicação. Isso é adequado
> para uma ferramenta interna com link não divulgado publicamente. Se no
> futuro for necessário reforçar a segurança por trás da senha, o próximo
> passo seria mover as escritas para uma API route usando a `service_role
> key` (nunca exposta ao navegador).

## 2. Configurar as variáveis de ambiente localmente

Copie o arquivo de exemplo e preencha com os valores do seu projeto Supabase:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ACCESS_PASSWORD=escolha-uma-senha-forte
```

`ACCESS_PASSWORD` é a senha única que todos os usuários vão digitar para
entrar no painel (não é um cadastro individual).

## 3. Rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Ele vai pedir a senha de
acesso (a mesma configurada em `ACCESS_PASSWORD`) e depois mostrar o painel.

## 4. Publicar no Vercel

1. Suba este projeto para um repositório novo no GitHub (se ainda não estiver
   em um).
2. Acesse [vercel.com](https://vercel.com), clique em **Add New → Project** e
   importe esse repositório ("Import Project").
3. Na tela de configuração, abra **Environment Variables** e adicione as três
   variáveis do passo 2 (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ACCESS_PASSWORD`) com os mesmos valores
   do seu `.env.local`.
4. Clique em **Deploy**.
5. Ao final, o Vercel gera um link (algo como `sema-licitacoes.vercel.app`) —
   esse é o link para compartilhar com as chefias.

Qualquer alteração futura enviada ao branch principal do repositório gera um
novo deploy automaticamente.

## Estrutura de dados

Tabela `processos` no Supabase — ver `supabase/schema.sql` para o DDL
completo. Campos principais: `grupo_despesa`, `objeto`, `fonte_recurso` (1
Tesouro / 2 Emenda Estadual / 3 Outros), `previsao_valor`, `responsavel`,
`prioridade` (Alta/Média/Baixa), `etapa_idx` (0 a 9, ver etapas abaixo),
`numero_sei`, `link_sei`, `sei_abertura`, `sei_etp`, `sei_tr`,
`observacoes`, `updated_at` (atualizado automaticamente a cada edição).

Etapas (`etapa_idx` 0 a 9):

0. Planejamento (DFD)
1. ETP
2. TR
3. Edital
4. Publicação
5. Sessão Pública
6. Habilitação/Julgamento
7. Recursos
8. Homologação
9. Contrato Assinado

## Funcionalidades

- Cartões de resumo: valor total previsto, processos não iniciados, em
  andamento e com contrato assinado, e distribuição por prioridade.
- Lista de processos com barra de progresso e etapa atual por extenso;
  atalho "SEI ↗" na linha quando o link do SEI está preenchido.
- Linha expansível com todos os campos editáveis, incluindo o seletor visual
  de etapa (10 passos clicáveis) e botão "Abrir no SEI ↗".
- Filtros por grupo de despesa, prioridade e etapa, além de busca por texto
  no objeto.
- Edições salvam automaticamente no Supabase (com debounce nos campos de
  texto) e são propagadas em tempo real para todos os usuários conectados via
  Supabase Realtime.
- Tela de senha única (variável `ACCESS_PASSWORD`), com sessão mantida em
  cookie para não pedir senha a cada acesso.
