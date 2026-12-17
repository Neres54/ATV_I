# GitHub Wrapped

Retrospectiva em telas (estilo *stories*) da atividade pública de um usuário do GitHub. Cada retrospectiva é salva no banco e ganha um link público para compartilhar.

Trabalho de **Programação para Internet II** · IFPI · ADS (2026.2) · Prof. Rogério Silva
Aluno: Paulo Germano da Silva Neres

## Links

- App publicado (Vercel): atv-i.vercel.app
- Repositório: https://github.com/Neres54/ATV_I.git
- Vídeo (YouTube): https://youtu.be/IjpH_VCglJo

## O que o app faz

- **Home** (`/`): campo para digitar um usuário do GitHub, botão "Gerar Wrapped" e lista dos Wrappeds mais vistos.
- **Capa** (`/[usuario]`): avatar, nome, ano e botão "Começar".
- **Telas da retrospectiva** (`/[usuario]/[tela]`): números do ano, linguagens, repositório destaque, ritmo e resumo.
- **Player de stories**: barra de progresso, avanço automático a cada 6 segundos, clique nas laterais ou setas do teclado para avançar e voltar.
- **Reações**: 🔥, 👏 e 😮, salvas no banco e contadas no resumo.
- **Atualizar**: botão no resumo que busca os dados de novo no GitHub e regrava o Wrapped.
- **Ranking** (`/ranking`): Wrappeds mais vistos e mais reagidos.

As métricas são calculadas uma vez, ao gerar o Wrapped, e guardadas no banco. As telas leem do banco, o que deixa a navegação rápida e poupa o limite da API do GitHub.

## Stack

- Next.js 16 (App Router) com TypeScript e Cache Components
- Tailwind CSS
- Supabase (Postgres), acessado só pelo servidor com `@supabase/supabase-js`
- API REST do GitHub
- Hospedagem na Vercel (plano gratuito)

## Como rodar localmente

1. Clone o repositório e entre na pasta:
   ```bash
   git clone [URL DO REPOSITÓRIO]
   cd github-wrapped
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Crie um projeto no [Supabase](https://supabase.com) e, no **SQL Editor**, rode o script `supabase/schema.sql` (cria as tabelas `wrapped` e `reactions`, as políticas de RLS e a função `increment_views`).
4. Crie o arquivo `.env.local` na raiz, com as variáveis abaixo.
5. Rode o projeto:
   ```bash
   npm run dev
   ```
   Abra `http://localhost:3000`.
6. Para conferir que o build de produção passa:
   ```bash
   npm run build
   ```

## Variáveis de ambiente

| Variável | Para que serve | Onde obter |
| --- | --- | --- |
| `GITHUB_TOKEN` | Token pessoal (somente leitura de dados públicos) para subir o limite da API do GitHub de 60 para 5.000 requisições/hora | GitHub → Settings → Developer settings → Personal access tokens |
| `SUPABASE_URL` | Endereço do projeto Supabase | Painel do Supabase → Project Settings |
| `SUPABASE_SECRET_KEY` | Chave secreta (`sb_secret_...`), usada só no servidor para gravar no banco | Painel do Supabase → Project Settings → API Keys |

Exemplo de `.env.local`:

```
GITHUB_TOKEN=
SUPABASE_URL=
SUPABASE_SECRET_KEY=
```

Nenhuma delas leva o prefixo `NEXT_PUBLIC_`, e nenhuma é lida em Client Components. O `.env.local` não vai para o repositório (está no `.gitignore`). No deploy, as mesmas três variáveis foram cadastradas em *Environment Variables* na Vercel.

## Banco de dados

O script completo está em `supabase/schema.sql`.

| Tabela | Guarda | Campos principais |
| --- | --- | --- |
| `wrapped` | Uma retrospectiva por usuário e ano | `id`, `username`, `year`, `data` (jsonb com as métricas), `views`, `created_at`, `updated_at` |
| `reactions` | Cada reação de visitante | `id`, `wrapped_id`, `kind` (fogo, palmas, uau), `created_at` |

A leitura é pública (RLS com política de `select`), e a escrita só acontece pelo servidor, com a chave secreta. A função `increment_views` soma 1 às visualizações dentro do próprio SQL, sem condição de corrida.

## Os 10 recursos do Next.js: requisito → arquivo(s)

| # | Recurso | Como foi atendido | Arquivo(s) |
| --- | --- | --- | --- |
| 1 | Sistema de Roteamento | Rotas estáticas `/` e `/ranking`; dinâmicas `/[usuario]` e `/[usuario]/[tela]`; route groups `(site)` e `(player)`. **A intercepting route do "Compartilhar" (modal) não foi implementada** (ver "Não implementado") | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx` |
| 2 | Sistema de Layouts | Layout raiz com `metadata` e `next/font`; layout do player que persiste entre as telas (a barra de progresso não remonta) | `app/layout.tsx`, `app/(site)/[usuario]/(player)/layout.tsx`, `components/Player.tsx` |
| 3 | Sistema de Navegação | `<Link>` entre as telas, na capa e no ranking; `useRouter` no avanço automático, no clique nas laterais e nas setas do teclado | `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/ranking/page.tsx`, `components/Player.tsx` |
| 4 | Loading e Streaming | `loading.tsx` nas telas da retrospectiva; dois `<Suspense>` independentes no Ranking ("Mais vistos" e "Mais reagidos") e um na Home | `app/(site)/[usuario]/(player)/[tela]/loading.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/page.tsx` |
| 5 | Tratamento de Erros | `notFound()` com `not-found.tsx` próprio para usuário inexistente; `error.tsx` com "Tentar de novo" | `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/error.tsx` |
| 6 | Server Components | Toda busca de dados é feita em Server Components; `'use client'` só no player, nas reações e no formulário (mais o `error.tsx`, que o Next.js exige que seja Client Component) | `components/Player.tsx`, `components/Reacoes.tsx`, `components/GerarForm.tsx` |
| 7 | Busca de Dados | Funções em `lib/` que chamam a API do GitHub e o banco no servidor; o token nunca chega ao navegador | `lib/github.ts`, `lib/wrapped.ts`, `lib/reacoes.ts`, `lib/ranking.ts`, `lib/supabase.ts` |
| 8 | Sistema de Cache | `'use cache'` + `cacheLife` + `cacheTag` nas chamadas ao GitHub, na leitura do Wrapped, nas reações e no ranking | `lib/github.ts`, `lib/wrapped.ts`, `lib/reacoes.ts`, `lib/ranking.ts` |
| 9 | Server Actions | `gerarWrapped` (valida, salva e redireciona) e `reagir` (com `useActionState` e estado pendente); `atualizarWrapped` para o botão Atualizar; `updateTag` depois de salvar | `lib/actions.ts`, `components/GerarForm.tsx`, `components/Reacoes.tsx` |
| 10 | API Routes | `GET /api/wrapped/[usuario]` devolve o JSON salvo (404 se não existir); `POST /api/wrapped/[usuario]/view` registra uma visualização | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` |

## Estrutura do projeto e diferenças em relação à estrutura sugerida

```
app/
├── layout.tsx
├── globals.css                      animação da barra de progresso
├── (site)/
│   ├── page.tsx                     /
│   ├── ranking/page.tsx             /ranking
│   └── [usuario]/
│       ├── page.tsx                 capa
│       ├── not-found.tsx
│       └── (player)/
│           ├── layout.tsx           player e barra de progresso
│           └── [tela]/
│               ├── page.tsx         as 5 telas
│               ├── loading.tsx
│               └── error.tsx
└── api/wrapped/[usuario]/
    ├── route.ts                     GET
    └── view/route.ts                POST
components/
├── GerarForm.tsx
├── Player.tsx
└── Reacoes.tsx
lib/
├── github.ts   metrics.ts   supabase.ts   actions.ts
├── wrapped.ts  telas.ts     reacoes.ts    ranking.ts
supabase/schema.sql
```

Mudanças em relação à estrutura sugerida no enunciado:

- **Layout do player em `(player)/layout.tsx`, e não em `[tela]/layout.tsx`.** Ao testar, vi que um layout dentro do segmento dinâmico `[tela]` é remontado a cada troca de tela (o `Player` era criado de novo, e a barra reiniciava). Subir o layout para um route group `(player)`, que não muda entre as telas, resolveu: o layout persiste.
- **Pasta `components/`** com `GerarForm.tsx`, `Player.tsx` e `Reacoes.tsx`. Separei os Client Components para manter as páginas como Server Components.
- **Arquivos extras em `lib/`**: `wrapped.ts` (leitura do Wrapped salvo), `telas.ts` (lista e validação do nome das telas), `reacoes.ts` e `ranking.ts` (consultas com cache).
- **Uma única página para as cinco telas.** `[tela]/page.tsx` recebe o nome da tela pela URL e renderiza o conteúdo certo; nomes inválidos caem no `notFound()`.
- **`<Suspense>` em torno de `params` e de `useParams`.** Com Cache Components, o Next.js 16 acusa "Blocking Route" quando esses valores são lidos fora de uma fronteira de `Suspense`.
- **Sem `compartilhar/` e `@modal/`** (ver abaixo).

## Não implementado e limitações conhecidas

- **Intercepting route / modal "Compartilhar"**: não foi implementada por falta de tempo. O card do resumo (tela final) cumpre o papel de "pronto para compartilhar", e o link público de cada Wrapped é `/[usuario]`.
- **Reações sem limite por visitante**: não há login, então a mesma pessoa pode reagir várias vezes.
- **Endpoints públicos sem proteção contra abuso**: `POST /api/wrapped/[usuario]/view` e a action `reagir` não têm limite de requisições, então os contadores podem ser inflados. O enunciado não pede autenticação, mas é o ponto mais frágil do upload de dados.
- **Tela Ritmo**: a API de eventos do GitHub só devolve os últimos 30 dias (até 300 eventos), e a própria tela avisa isso. O horário é calculado em UTC-3 (Brasília), de forma simplificada.
- **Contagem de visualizações**: é registrada uma vez por sessão do player, ao abrir as telas.
- **Dois bônus não feitos**: login com GitHub, avatares com `next/image` e comparação entre usuários.

## Uso de IA

O desenvolvimento foi feito com o Claude pelo chat (sem agente autônomo): eu colava o código gerado em cada etapa, rodava, testava, corrigia os erros que apareciam e fazia um commit ao fim de cada etapa. O registro do que aprendi em cada recurso está no `PLANO.md`.
