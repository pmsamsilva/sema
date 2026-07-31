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
4. **Se você já tinha rodado uma versão anterior deste painel** (sem os
   campos de trâmite/prazo da IN SEAD nº 17/2021), não rode `schema.sql` de
   novo — em vez disso, execute
   `supabase/migrations/002_tramite_prazo.sql`, que adiciona as colunas novas
   (`modalidade_tramite`, `categoria_prazo`, `data_provocacao`,
   `checklist_documentos`) sem apagar nenhum dado existente.
5. Vá em **Project Settings → API** e copie:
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

Campos do fluxo da IN SEAD nº 17/2021: `modalidade_tramite` ("Direto pela
Secretaria" / "Via SEAD" / "Não classificado"), `categoria_prazo` (I a VI,
ver tabela abaixo), `data_provocacao` (data em que a SEAD solicitou
manifestação) e `checklist_documentos` (jsonb com os itens do Art. 3º).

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

## Regras da IN SEAD nº 17/2021

- **Modalidade de trâmite**: cada processo indica se corre "Direto pela
  Secretaria", "Via SEAD" ou está "Não classificado". Ao lado do campo, o
  painel exibe uma sugestão (não vinculante) baseada no Art. 3º:
  - Se `grupo_despesa` for "SAÚDE ANIMAL" ou "ZOOLÓGICO" e o objeto envolver
    medicamentos, vacinas, insumos veterinários ou exames/procedimentos
    laboratoriais, sugere "Direto pela Secretaria" (Art. 3º, §único, alínea
    "d" — insumos para animais sob tutela do município).
  - Caso contrário, sugere pela regra geral de valor: até R$ 10.000,00 →
    "Direto pela Secretaria" (a Secretaria pesquisa e envia 3 orçamentos à
    SEAD); acima disso → "Via SEAD".
  - A sugestão nunca altera o campo sozinha — o usuário confirma clicando em
    "Aplicar sugestão" ou escolhe outra opção manualmente.
- **Categoria de prazo** (Art. 6º/7º): I a VI, cada uma com um prazo em dias
  úteis para a Secretaria responder à SEAD quando provocada (categorias I,
  II, III e VI = 5 dias úteis; IV e V = 2 dias úteis).
- **Cálculo de prazo**: a partir de `data_provocacao` + `categoria_prazo`, o
  painel soma os dias úteis (excluindo sábados, domingos, feriados nacionais
  fixos e os feriados móveis calculados a partir da Páscoa — Carnaval,
  Sexta-feira Santa e Corpus Christi) e mostra um selo colorido, tanto na
  linha recolhida quanto no painel expandido:
  - 🟢 verde — dentro do prazo, com dias úteis restantes;
  - 🟠 âmbar — vencendo (vence hoje ou amanhã);
  - 🔴 vermelho — vencido, com os dias úteis de atraso.
- **Checklist de documentos** (Art. 3º): itens informativos que não travam o
  fluxo — solicitação/ofício, TR/memorial descritivo, estudo de mercado,
  orçamentos formais, planilha de custos e reserva financeira.
- **Filtros**: além de grupo, prioridade e etapa, é possível filtrar por
  modalidade de trâmite e por status de prazo (dentro do prazo / vencendo /
  vencido).
