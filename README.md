# Painel de Contratações — SEMA (Prefeitura de Sorocaba)

Sistema web para acompanhar o andamento de contratações/licitações da
Secretaria do Meio Ambiente e Sustentabilidade (SEMA), com múltiplos usuários
editando os mesmos dados em tempo real.

**Stack:** Next.js (App Router) + TypeScript + Supabase (Postgres + Realtime) + Vercel.

---

## 1. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (se ainda não tiver um).
2. Abra **SQL Editor** → **New query**, cole o conteúdo de `supabase/schema.sql`
   e execute. Isso cria as tabelas `processos` e `usuarios`, os triggers de
   auditoria, o Realtime e as políticas de RLS por nível de acesso.
3. Ainda no SQL Editor, execute, nesta ordem:
   - `supabase/seed.sql` — os 32 processos iniciais.
   - `supabase/seed_usuarios.sql` — os 2 usuários iniciais (`admin` e
     `bemestar`; senhas na seção 4 abaixo).
4. **Se você já tinha rodado uma versão anterior deste painel** (a que usava
   senha única), NÃO rode `schema.sql` de novo — em vez disso, rode em ordem
   os arquivos que ainda faltam em `supabase/migrations/` (eles são aditivos
   e não apagam dados):
   - `002_tramite_prazo.sql` (se ainda não rodou) — campos da IN SEAD nº 17/2021.
   - `004_usuarios_auth.sql` — tabela `usuarios` + RLS por nível de acesso.
   Depois rode `supabase/seed_usuarios.sql`.
   **Rode isso ANTES de publicar o código novo** — sem a tabela `usuarios`
   ninguém consegue fazer login, já que a senha única deixou de existir.
5. Vá em **Project Settings → API** e copie:
   - **Project URL** → variável `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → variável `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → variável `SUPABASE_SERVICE_ROLE_KEY` (secreta —
     nunca exponha no navegador; usada só na rota de login para localizar o
     usuário antes de existir qualquer sessão)
6. Ainda em **Project Settings → API**, abra **JWT Settings** e copie o
   **JWT Secret** → variável `SUPABASE_JWT_SECRET` (também secreta).

> Como funciona o login: cada usuário tem uma linha em `usuarios` com a senha
> em hash bcrypt (nunca em texto puro). No login, a aplicação confere a senha
> e assina um token (JWT) com o mesmo segredo que o Supabase usa para
> validar requisições — por isso as políticas de RLS em `processos` e
> `usuarios` conseguem checar `auth.jwt() ->> 'nivel_acesso'` diretamente no
> banco, sem depender do Supabase Auth. Isso significa que a restrição por
> nível de acesso (admin/edição/visualização) é aplicada pelo próprio
> Postgres, não só pela interface.

## 2. Configurar as variáveis de ambiente localmente

Copie o arquivo de exemplo e preencha com os valores do seu projeto Supabase:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_JWT_SECRET=...
```

## 3. Rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Ele vai pedir usuário e
senha — use um dos usuários criados no passo 1.4.

## 4. Usuários iniciais e troca de senha

| Usuário | Senha inicial | Nível de acesso | Nome de exibição |
|---|---|---|---|
| `admin` | `andmat2008` | admin | Administrador |
| `bemestar` | `semabe` | edição | Bem-Estar Animal |

**Antes de divulgar o link para as chefias**: faça login como `admin`, abra
**Usuários** no topo do painel e troque a senha do `admin` (botão "Redefinir
senha") por uma senha definitiva — `andmat2008` é só para o primeiro acesso.
A partir daí, o próprio painel de administração de usuários é o lugar para
criar novos usuários, mudar nível de acesso, desativar quem sair da equipe e
redefinir senhas — nenhuma dessas operações precisa mais do SQL Editor.

Níveis de acesso:

- **admin** — acesso completo, incluindo o painel de administração de usuários.
- **edição** — vê e edita todos os processos (etapas, SEI, checklist,
  observações etc.), mas não vê nem acessa a administração de usuários.
- **visualização** — acesso somente leitura a todos os processos; nenhum
  campo, seletor ou botão de edição fica habilitado.

## 5. Publicar no Vercel

1. Suba este projeto para um repositório novo no GitHub (se ainda não estiver
   em um).
2. Acesse [vercel.com](https://vercel.com), clique em **Add New → Project** e
   importe esse repositório ("Import Project").
3. Na tela de configuração, abra **Environment Variables** e adicione as
   quatro variáveis do passo 2 (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
   `SUPABASE_JWT_SECRET`) com os mesmos valores do seu `.env.local`.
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
- Login individual (usuário + senha) com sessão de 7 dias em cookie, níveis
  de acesso e painel de administração de usuários — ver seção abaixo.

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

## Módulo de autenticação e níveis de acesso

- **Login individual**: tabela `usuarios` (usuário, senha em hash bcrypt,
  nome de exibição, nível de acesso, ativo, criado em/por). Sem cadastro
  público — só um admin cria novos usuários, pelo painel em **Usuários**.
- **Sessão**: ao logar, a aplicação assina um JWT (7 dias) guardado num
  cookie `httpOnly`. O middleware (`src/proxy.ts`) valida esse token em toda
  navegação e redireciona para `/login` se estiver ausente/expirado/inválido.
- **Reforço em duas camadas**: além da interface esconder/desabilitar o que
  cada nível não pode fazer, as políticas de RLS do Postgres também
  verificam o nível de acesso do token (`auth.jwt() ->> 'nivel_acesso'`) —
  então mesmo chamando a API do Supabase diretamente (fora da interface), um
  usuário de "visualização" não consegue gravar em `processos`, e ninguém
  além de "admin" consegue ler/gravar em `usuarios` (exceto a própria linha).
- **Auditoria**: cada `UPDATE` em `processos` grava automaticamente
  `ultima_alteracao_por` (nome de exibição) e `ultima_alteracao_em`
  (timestamp), lidos do JWT da requisição por um trigger no banco — não é um
  campo que o front-end envia, então não pode ser forjado. Aparece no rodapé
  do painel expandido de cada processo.
- **Desativação, não exclusão**: "desativar" um usuário só marca `ativo =
  false` (bloqueia login) — o nome de exibição continua aparecendo nos
  registros de auditoria antigos. Não há operação de exclusão na interface.
- **Painel de administração de usuários** (`/admin`, só para nível admin):
  lista todos os usuários, cria novos (com senha gerada automaticamente e
  botão de copiar, ou senha manual), edita nível de acesso, ativa/desativa e
  redefine senha. Um admin não consegue desativar a própria conta pelo
  painel (evita se autobloquear).
- **Limitação a ter em mente**: a sessão dura até 7 dias ou até o logout. Se
  um admin desativar alguém que já está logado, o acesso dessa pessoa só é
  efetivamente cortado quando o token expirar ou ela fizer logout — a
  desativação impede login *novo*, mas não encerra uma sessão já aberta na
  hora. Para revogação imediata, seria necessário um mecanismo adicional
  (ex.: checar `ativo` a cada requisição), que não foi implementado nesta
  versão para manter o modelo simples.
