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
