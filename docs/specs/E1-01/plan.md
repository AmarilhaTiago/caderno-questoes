# Plan: E1-01, Login por e-mail e senha e rota protegida

Card: `docs/backlog/E1-01-login-email-senha.md` · Referências: PRD E1, D-04, ADR-0001, ADR-0003, ADR-0009.

## Decisões (análise feita pelo tech lead em 28/11/2026)

| # | Ambiguidade | Decisão | Motivo |
| --- | --- | --- | --- |
| 1 | Biblioteca de rotas | `react-router` (v8, modo declarativo: `BrowserRouter` + `Routes`) | ADR-0009; padrão do ecossistema; o E1-02 completa as rotas |
| 2 | Onde fica o estado de sessão | `SessaoProvider` (contexto) com `sessao`, `carregando`, `entrar(email, senha)` e `sair()`; hook `useSessao()` | Um ponto só para todas as telas; fácil de simular nos testes |
| 3 | Como testar sem Supabase real nos testes de componente | O provider recebe o cliente por prop opcional (`cliente = supabase`); os testes passam um duplo com `auth.getSession`, `auth.onAuthStateChange`, `auth.signInWithPassword` e `auth.signOut` | Testes rápidos e determinísticos; o E2E cobre o Supabase real |
| 4 | Variável da chave | `VITE_SUPABASE_PUBLISHABLE_KEY` (já em `app/.env.example` e `vite-env.d.ts`) | O CLI novo usa publishable key; o supabase-js aceita no lugar da anon key |
| 5 | Variáveis ausentes | `lib/supabase.ts` lança `Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY em app/.env.local')` | Falha cedo com mensagem útil |
| 6 | Mensagens de erro | `invalid_credentials` / "Invalid login credentials" → "E-mail ou senha incorretos."; erro de rede (`AuthRetryableFetchError` ou `TypeError` de fetch) → "Não foi possível falar com o servidor. Verifique a conexão e tente de novo."; outro → "Não foi possível entrar. Tente de novo." | Português claro, sem detalhes técnicos |
| 7 | Volta para a rota pedida | `RotaProtegida` redireciona para `/entrar` com `state: { de: location }`; após entrar, `navigate(de ?? '/', { replace: true })`. Logado acessando `/entrar` vai para `/` | Comportamento esperado do aceite |
| 8 | Tela enquanto a sessão carrega | Texto "Carregando…" centralizado (sem piscar a tela de login) | Sessão persistida é lida de forma assíncrona |
| 9 | Botão Sair neste card | Na tela inicial (o cabeçalho de verdade vem no E1-02) | Escopo mínimo |
| 10 | Variáveis no Playwright | `playwright.config.ts` carrega `app/.env.local` com `loadEnv` do Vite para o build do `webServer`; no CI as variáveis vêm de `supabase status -o json` via `$GITHUB_ENV` | Mesmo build para local e CI |
| 11 | Supabase no CI para E2E | O job `app` passa a: `npm ci` na raiz, `npx supabase start -x studio,imgproxy,storage-api,edge-runtime,logflare,vector,supavisor,mailpit,postgres-meta`, exportar `VITE_SUPABASE_URL=API_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY=PUBLISHABLE_KEY` com `jq`, e só então build e E2E | Login E2E precisa de Auth real |
| 12 | Testes existentes | `App.test.tsx` passa a renderizar com o duplo de cliente; `e2e/inicio.spec.ts` vira `e2e/auth.spec.ts` + o teste do manifesto continua | A tela inicial agora exige login |

Nenhuma pergunta ao Tiago: tudo coberto por D-04 e ADR-0003.

## Arquivos

Criar:
- `app/src/lib/supabase.ts`: `createClient<Database>(url, chave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })`.
- `app/src/funcionalidades/auth/SessaoProvider.tsx`, `useSessao.ts`, `RotaProtegida.tsx`, `TelaEntrar.tsx`, `mensagensDeErro.ts` (função pura `mensagemDeErroDeLogin(erro)`).
- `app/src/funcionalidades/auth/*.test.tsx` e `mensagensDeErro.test.ts`.
- `app/src/test/clienteFalso.ts`: fábrica do duplo do cliente Supabase (reaproveitada nos próximos cards).
- `app/e2e/auth.spec.ts` e `app/e2e/ajudantes.ts` (função `entrar(page)` com o usuário do seed).

Alterar:
- `app/src/main.tsx` (envolver com `BrowserRouter` e `SessaoProvider`), `app/src/App.tsx` (rotas `/entrar` e `/` protegida), `app/src/App.test.tsx`.
- `app/playwright.config.ts` (carregar `.env.local`), remover `app/e2e/inicio.spec.ts` (manifesto vai para `auth.spec.ts` ou `pwa.spec.ts`).
- `.github/workflows/ci.yml` (decisão 11).
- `app/package.json` (dependência `react-router`).

## Passos

1. `npm i react-router` em `app/`.
2. Escrever `mensagensDeErro.test.ts` e os testes de componente da spec (red).
3. Implementar `mensagensDeErro.ts`, `supabase.ts`, `SessaoProvider`, `useSessao`, `RotaProtegida`, `TelaEntrar`; ligar no `main.tsx`/`App.tsx` (green).
4. Escrever `e2e/auth.spec.ts`; criar `app/.env.local` a partir de `npm run db:status`; rodar com o Supabase local.
5. Ajustar o CI (decisão 11) e conferir no push.
6. `npm run verificar` e `npm --prefix app run e2e` verdes.

## Riscos

- `onAuthStateChange` dispara `INITIAL_SESSION`; não chamar `getSession` e o listener de forma que gere dois estados conflitantes: usar o listener como fonte de verdade e `getSession` só para o primeiro valor, ou só o listener.
- O E2E roda em paralelo nos projetos `desktop` e `celular` com o mesmo usuário: login simultâneo é permitido pelo Supabase; não chamar `signOut({ scope: 'global' })` nos testes (use o padrão `local`), senão um teste derruba o outro.

## Notas da implementação (28/11/2026)

Desvios pequenos do plano, decididos durante a implementação:

- **Cliente preguiçoso.** `lib/supabase.ts` exporta `criarClienteSupabase({ url, chave })` (lança o erro da decisão 5) e `obterSupabase()`, que cria o cliente único na primeira chamada. Assim, importar o `SessaoProvider` nos testes (com o duplo) não exige as variáveis. O `SessaoProvider` usa `cliente ?? obterSupabase()`.
- **Cliente no contexto.** O valor de `useSessao()` inclui `cliente`, e `useCliente()` o devolve: os hooks dos próximos cards (ex.: E1-03) pegam o cliente dali e recebem o duplo nos testes sem prop extra.
- **Volta para a rota pedida.** A `TelaEntrar` não navega de forma imperativa: com sessão, ela renderiza `<Navigate to={de ?? '/'} replace />`. Isso cobre "depois de entrar" e "logado em /entrar" sem corrida entre o novo estado e o `navigate`.
- **`entrar` devolve a mensagem** (`string | null`) já traduzida; a sessão é aplicada pela resposta do `signInWithPassword` e também pelo `onAuthStateChange`.
- **`sair` usa `signOut({ scope: 'local' })`**: sair num aparelho não derruba os outros (e evita um teste E2E derrubar o outro).
- **Ajudantes de teste:** `src/test/clienteFalso.ts` (duplo + `sessaoFalsa`) e `src/test/renderizar.tsx` (`renderizarComSessao`, `RotasDeTeste`, `LocalAtual`). O ESLint desliga `react-refresh/only-export-components` em `src/test/**`.
- **`tsconfig.node.json`** ganhou `DOM` no `lib`, porque os testes E2E usam `document` dentro de `page.evaluate`.
- **E2E de 360 px** (`alvos de 44 px...`) força o viewport com `setViewportSize`, então roda nos dois projetos sem `skip`.
- Até o E1-02, qualquer rota protegida (`*`) mostra a tela inicial.
