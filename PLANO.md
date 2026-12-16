# PLANO.md: GitHub Wrapped (Next.js 16 + Supabase)

Plano de implementação com uma etapa por recurso do Next.js, na ordem em que foi feito. Ao fim de cada etapa, anotei o que aprendi.

## Como desenvolvi

- Usei o Claude pelo chat, sem agente de programação (não tenho plano pago, então não pude usar o Claude Code).
- Fiz uma etapa por vez: recebia o código, colava nos arquivos, rodava, testava e fazia um commit antes de seguir.
- Quando algo dava erro (tela vermelha do Next.js, `Blocking Route`, layout remontando), li a mensagem e ajustei antes de continuar.

## Etapa 0: Preparação

**O que foi feito:** repositório público no GitHub, projeto Supabase, tabelas `wrapped` e `reactions` pelo SQL Editor, token do GitHub, `create-next-app` e `.env.local`. O script do banco ficou em `supabase/schema.sql`.

**O que aprendi:**
- Chaves e tokens ficam só no servidor (`.env.local` e variáveis da Vercel), sem `NEXT_PUBLIC_`, e o `.env.local` fica fora do Git.
- A chave **secreta** do Supabase (`sb_secret_...`) ignora as regras de RLS, por isso só o servidor pode usá-la. A chave publishable é a que pode ir ao navegador.
- O token do GitHub sobe o limite da API de 60 para 5.000 requisições por hora.

## Etapa 1: Sistema de Roteamento (recurso 1)

**O que foi feito:** rotas estáticas (`/` e `/ranking`), dinâmicas (`/[usuario]` e `/[usuario]/[tela]`) e dois route groups, `(site)` e `(player)`. A intercepting route do "Compartilhar" não foi feita.

**Arquivos:** `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`.

**O que aprendi:**
- Cada pasta dentro de `app/` vira uma URL, e o `page.tsx` é o que responde por ela.
- Route group (pasta entre parênteses) organiza o código sem aparecer na URL, e duas páginas não podem responder à mesma rota.
- No Next.js 16, `params` é uma Promise, então é preciso usar `await params`.

## Etapa 2: Sistema de Layouts (recurso 2)

**O que foi feito:** layout raiz com `metadata` e `next/font`, e o layout do player com a barra de progresso.

**Arquivos:** `app/layout.tsx`, `app/(site)/[usuario]/(player)/layout.tsx`, `components/Player.tsx`.

**O que aprendi:**
- Um layout deveria persistir entre as páginas, mas o primeiro teste mostrou o contrário: com o layout dentro de `[tela]`, o `Player` foi montado de novo a cada troca de tela (10 mensagens no console, em vez de 2).
- O motivo é que o layout pertence ao segmento dinâmico `[tela]`, e esse segmento muda quando o valor muda. Subir o layout para o route group `(player)` resolveu.
- Em desenvolvimento, o React monta componentes duas vezes (Strict Mode), então o esperado era 2 mensagens no carregamento e nenhuma nova ao navegar.

## Etapa 3: Sistema de Navegação (recurso 3)

**O que foi feito:** `<Link>` entre as telas e `useRouter` no player (avanço automático, clique nas laterais e setas do teclado).

**Arquivos:** `components/Player.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/ranking/page.tsx`.

**O que aprendi:**
- `<Link>` serve para navegação declarativa, e `useRouter().push` para navegar por código (depois de um evento).
- O avanço automático usa a própria animação CSS da barra: quando ela termina (`onAnimationEnd`), chama o `router.push`. Não precisei de `setInterval`.
- Os hooks (`useEffect`, `useRef` etc.) precisam rodar sempre na mesma ordem, antes de qualquer `return`. Colocar um `useEffect` depois de um `return` condicional quebra essa regra.

## Etapa 4: Loading e Streaming (recurso 4)

**O que foi feito:** `loading.tsx` nas telas da retrospectiva e dois `<Suspense>` independentes no Ranking, mais um na Home.

**Arquivos:** `app/(site)/[usuario]/(player)/[tela]/loading.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/page.tsx`.

**O que aprendi:**
- Cada `<Suspense>` isola um pedaço da página: a página aparece na hora e cada lista chega por streaming quando a sua consulta termina, sem uma esperar a outra.
- Com Cache Components, ler `params` ou `useParams` sem `<Suspense>` gera o erro "Blocking Route". A solução foi envolver o componente em `<Suspense>` (na capa e no layout do player).
- No `npm run build`, as rotas aparecem como "Partial Prerender": uma parte sai pronta como estática e a parte dinâmica chega por streaming.

## Etapa 5: Tratamento de Erros (recurso 5)

**O que foi feito:** `notFound()` com `not-found.tsx` para usuário ou tela inexistente, e `error.tsx` com o botão "Tentar de novo".

**Arquivos:** `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/error.tsx`.

**O que aprendi:**
- `notFound()` renderiza o `not-found.tsx` mais próximo, e o `error.tsx` captura erros lançados durante a renderização.
- O `error.tsx` precisa ser Client Component (`"use client"`) e recebe a função `reset`, que tenta renderizar de novo.
- Para testar o `error.tsx`, o `throw` precisa estar dentro da função da página, não solto no topo do arquivo.
- Na API do GitHub, 404 significa usuário inexistente, e 403 ou 429, limite estourado. Tratei o primeiro como "não encontrado" e deixei o segundo virar erro.

## Etapa 6: Server Components (recurso 6)

**O que foi feito:** todas as páginas buscam dados no servidor. `'use client'` ficou só nos componentes que precisam de estado ou de eventos do navegador.

**Arquivos:** `components/Player.tsx`, `components/Reacoes.tsx`, `components/GerarForm.tsx` (Client Components); páginas em `app/` (Server Components).

**O que aprendi:**
- O padrão é Server Component. Só vira Client Component o que usa estado, efeitos, eventos ou hooks como `useRouter` e `useActionState`.
- Um Client Component pode receber Server Components como `children`: o `Player` é client, mas as telas dentro dele continuam sendo server.

## Etapa 7: Busca de Dados (recurso 7)

**O que foi feito:** funções em `lib/` que chamam a API do GitHub e o Supabase, só no servidor. As métricas são calculadas uma vez e guardadas no banco; as telas leem do banco.

**Arquivos:** `lib/github.ts`, `lib/metrics.ts`, `lib/wrapped.ts`, `lib/reacoes.ts`, `lib/ranking.ts`, `lib/supabase.ts`.

**O que aprendi:**
- O token e a chave do Supabase só existem no servidor, então o navegador nunca fala direto com o GitHub nem com o banco.
- Calcular as métricas ao gerar o Wrapped, e não a cada visita, deixa as telas rápidas e poupa o limite da API.
- A API de eventos só cobre os últimos 30 dias (até 300 eventos), então a tela Ritmo precisa avisar isso.

## Etapa 8: Sistema de Cache (recurso 8)

**O que foi feito:** `'use cache'` com `cacheLife` e `cacheTag` nas chamadas ao GitHub, na leitura do Wrapped, nas reações e no ranking.

**Arquivos:** `lib/github.ts`, `lib/wrapped.ts`, `lib/reacoes.ts`, `lib/ranking.ts`.

**O que aprendi:**
- `'use cache'` guarda o resultado da função, `cacheLife` define por quanto tempo vale, e `cacheTag` dá um nome ao cache para poder expirá-lo depois.
- Dentro de uma função com `'use cache'` não dá para ler `cookies()` nem `headers()`, então o cliente do Supabase precisa ser independente de cookies.
- Para o botão "Atualizar", o cache do GitHub atrapalharia (dados de até 1 hora atrás). Criei `buscarFresco`, que busca sem passar pelo cache, e depois expiro as tags.

## Etapa 9: Server Actions (recurso 9)

**O que foi feito:** `gerarWrapped` (valida o usuário, busca, calcula, salva e redireciona), `reagir` (com `useActionState` e estado pendente) e `atualizarWrapped`.

**Arquivos:** `lib/actions.ts`, `components/GerarForm.tsx`, `components/Reacoes.tsx`.

**O que aprendi:**
- Server Actions rodam no servidor, mas podem ser chamadas por um `<form action={...}>`. A entrada precisa ser validada no servidor também, porque qualquer um pode chamar a action.
- `useActionState` devolve o estado da ação, a função para o formulário e o `pending`, que usei para desativar o botão durante o envio.
- `upsert` com `onConflict` cria ou atualiza o Wrapped sem zerar as visualizações.
- `updateTag` expira o cache com a mesma tag, e o `redirect` precisa ser a última coisa da função, porque ele interrompe a execução.

## Etapa 10: API Routes (recurso 10)

**O que foi feito:** `GET /api/wrapped/[usuario]` (JSON salvo ou 404) e `POST /api/wrapped/[usuario]/view` (registra uma visualização).

**Arquivos:** `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts`.

**O que aprendi:**
- Em um Route Handler, o nome da função exportada (`GET`, `POST`) define o verbo HTTP, e `params` também é uma Promise.
- O contador usa a função `increment_views` do banco, que faz `views = views + 1` dentro do próprio SQL. Assim duas visualizações ao mesmo tempo não se perdem.
- O player chama o `POST` uma vez por sessão (com um `useRef` para não contar duas vezes no Strict Mode).

## Etapa 11: Deploy e entrega

**O que foi feito:** `npm run build` local sem erros, deploy na Vercel (plano gratuito) com as três variáveis de ambiente cadastradas, e teste do link público.

**O que aprendi:**
- Rodar o build local antes do deploy ajuda a achar erros de tipo e de rota sem esperar a Vercel.
- O `.env.local` não vai para o GitHub, então as variáveis precisam ser cadastradas na Vercel, e variáveis novas só valem para deploys feitos depois.
- Cada `git push` na branch `main` gera um deploy novo automaticamente.

## Pendências

- Intercepting route do "Compartilhar" (modal): não implementada.
- Bônus (login com GitHub, `next/image`, comparar usuários): não implementados.
