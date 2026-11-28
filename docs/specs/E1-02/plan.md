# Plan: E1-02, Casco do app (rotas, TanStack Query, layout, tema e indicador de conexão)

Card: `docs/backlog/E1-02-casco-do-app.md` · Referências: PRD E1 e seção 9, D-03, ADR-0002, ADR-0009.

## Decisões (análise feita pelo tech lead em 28/11/2026)

| # | Ambiguidade | Decisão | Motivo |
| --- | --- | --- | --- |
| 1 | Quantos itens na navegação do celular | Barra inferior fixa com 5: Início (`/`), Resolver, Erros, Importar, Mais (`/mais`, que lista Anki, Configurações e Sair) | Mais de 5 itens não cabem com alvo de 44 px em 360 px |
| 2 | Navegação no PC | A partir de `lg` (1024 px): barra lateral fixa com todos os itens (Início, Resolver, Erros, Importar, Anki, Configurações) e "Sair" no rodapé dela; a barra inferior some | Espaço sobra; um clique para tudo |
| 3 | Onde fica o painel | `/` é a tela inicial e vira o painel no E7 (não existe `/painel`) | Um destino a menos |
| 4 | Destaque da rota atual | `NavLink` com `aria-current="page"` + estilo (fundo e texto em negrito), não só cor | Acessibilidade (contraste AA, daltonismo) |
| 5 | Padrões do TanStack Query | `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnReconnect: true`, `retry: 1`; `QueryClient` criado em `lib/queryClient.ts` por fábrica (`criarQueryClient()`), para testes isolados | ADR-0002 |
| 6 | Detecção de conexão | Hook `useOnline()` com `navigator.onLine` e eventos `online`/`offline` (via `useSyncExternalStore`) | Simples e testável; o Supabase não expõe estado de rede |
| 7 | Bloquear gravação sem conexão | Componente `AvisoSemConexao` (faixa no topo, `role="status"`) mostrado automaticamente pelo layout quando offline, e o hook `useOnline` para cada tela desabilitar seus botões de gravar | Reutilizável pelos próximos cards (E2–E8) |
| 8 | Tema | Preferência `sistema` \| `claro` \| `escuro` em `localStorage` (`caderno.tema`), padrão `sistema`. Botão no cabeçalho alterna entre claro e escuro (gravando a escolha explícita); em `/configuracoes`, um seletor de 3 opções permite voltar a "Seguir o sistema". Classe `dark` no `<html>`. Script inline mínimo no `index.html` aplica a classe antes do React carregar, para não piscar | Card pede "segue o sistema + botão que alterna e fica salvo" |
| 9 | Foco visível | Regra global em `index.css`: `:focus-visible { outline: 3px solid; outline-offset: 2px }` com cor de contraste nos dois temas | Navegação por teclado |
| 10 | Tela 404 | "Página não encontrada" + link "Voltar para o início" | |
| 11 | Títulos das páginas | Cada rota define `<h1>` e `document.title` = "<Página> · Caderno" (hook `useTituloDaPagina`) | Leitor de tela e abas |
| 12 | Sair | Sai do cabeçalho do E1-01 e vai para a barra lateral (PC) e para `/mais` (celular) | Layout definitivo |

Nenhuma pergunta ao Tiago: decisões de interface dentro do PRD e dos ADRs. Ele valida o visual na revisão do fim do E1.

## Arquivos

Criar:
- `app/src/lib/queryClient.ts`
- `app/src/componentes/layout/LayoutApp.tsx` (cabeçalho + `<Outlet />` + navegação), `Cabecalho.tsx`, `NavegacaoPrincipal.tsx` (inferior e lateral, mesma lista de itens em `itensDeNavegacao.ts`)
- `app/src/componentes/conexao/useOnline.ts`, `IndicadorConexao.tsx`, `AvisoSemConexao.tsx`
- `app/src/componentes/tema/tema.ts` (funções puras: ler/gravar preferência, resolver tema efetivo), `useTema.ts`, `BotaoTema.tsx`
- `app/src/componentes/useTituloDaPagina.ts`
- `app/src/funcionalidades/{inicio,resolver,erros,importar,anki,configuracoes,mais}/Pagina*.tsx` (placeholders com `<h1>`), `app/src/funcionalidades/nao-encontrada/PaginaNaoEncontrada.tsx`
- Testes correspondentes (`*.test.ts(x)`) e `app/e2e/navegacao.spec.ts`

Alterar:
- `app/src/App.tsx` (árvore de rotas com `LayoutApp` dentro da `RotaProtegida`), `app/src/main.tsx` (`QueryClientProvider`), `app/index.html` (script de tema), `app/src/index.css` (foco visível)
- `app/package.json` (`@tanstack/react-query`)

## Passos

1. `npm i @tanstack/react-query` em `app/`.
2. Testes U/C da spec (red): `tema.test.ts`, `useOnline.test.tsx`, `NavegacaoPrincipal.test.tsx`, `LayoutApp.test.tsx`, `BotaoTema.test.tsx`, `rotas.test.tsx`.
3. Implementar até verde.
4. `e2e/navegacao.spec.ts` (desktop e celular).
5. `npm run verificar` e E2E verdes.

## Riscos

- O script inline do tema no `index.html` precisa ser pequeno e não quebrar com `localStorage` indisponível (try/catch).
- `position: fixed` da barra inferior: reservar espaço no fim do conteúdo (`padding-bottom`) e respeitar `env(safe-area-inset-bottom)` no Android com gestos.

## Notas da implementação (28/11/2026)

- **Moldura das telas:** `componentes/Pagina.tsx` (`<h1>` + `useTituloDaPagina`) evita repetir o título em cada placeholder. A `TelaEntrar` também define o título da aba ("Entrar · Caderno").
- **Tema:** `tema.ts` guarda a preferência só no `localStorage` (sem cópia em memória, a não ser quando o aparelho não deixa gravar) e funciona como armazém do `useSyncExternalStore`, então o botão do cabeçalho e o seletor de Configurações ficam sempre em sincronia. Com "Seguir o sistema", a troca do tema do sistema é aplicada na hora (`matchMedia` `change`).
- **Navegação:** `NavegacaoPrincipal` renderiza as duas barras (`aria-label` "Navegação lateral" e "Navegação inferior"); o CSS mostra uma delas. O "Sair" da lateral e o de `/mais` chamam `useSessao().sair`.
- **Rotas:** `RotaProtegida` → `LayoutApp` → páginas; `*` dentro do layout é a 404 (só para quem está logado; sem sessão, qualquer rota vai para `/entrar`).
- **Testes:** o setup do Vitest limpa `localStorage`, a classe do `<html>`, o título e os mocks depois de cada teste (protegido para os testes no ambiente node). `src/test/conexao.ts` simula `online`/`offline`. Os E2E de 360 px e 1280 px forçam o viewport com `setViewportSize` e rodam nos dois projetos, sem `skip`.
- **Tema sem piscar (E2E):** o teste bloqueia todo o JS (`page.route('**/*.js', abort)`) e recarrega: se o `<html>` tem `dark`, só o script inline pode ter aplicado. O arquivo usa `serviceWorkers: 'block'` para o service worker não servir o JS do cache.
- **E2E do E1-01 ajustados:** `entrar(page)` espera o cabeçalho (`banner`); `sair(page)` usa a lateral no PC e `/mais` no celular.
- **Pendência menor:** o bundle passou de 500 kB (513 kB, 149 kB gzip) e o Vite avisa. Dividir por rota (`lazy`) quando as telas pesadas chegarem (E4/E7).
