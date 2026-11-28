# Spec: E1-02, Casco do app

Níveis: **U** = Vitest, **C** = Vitest + Testing Library (cliente Supabase simulado, sessão ativa), **E** = Playwright logado com o usuário do seed (ajudante `entrar(page)` do E1-01).

## CA1: Rotas, placeholders e 404

- **Cenário 1.1**: cada rota mostra seu `<h1>` e o título da aba
  - `/` → "Início"; `/resolver` → "Resolver"; `/erros` → "Meus erros"; `/importar` → "Importar"; `/anki` → "Anki"; `/configuracoes` → "Configurações"; `/mais` → "Mais"
  - `document.title` = "<h1> · Caderno"
  - Teste: **C** `rotas.test.tsx` › `cada rota mostra seu título` (tabela de casos)
- **Cenário 1.2**: rota inexistente
  - Quando acesso `/nao-existe`
  - Então vejo "Página não encontrada" e um link "Voltar para o início" que leva a `/`
  - Teste: **C** `rotas.test.tsx` › `rota inexistente mostra 404 com link para o início`
- **Cenário 1.3**: as rotas do app exigem login (herdado do E1-01)
  - Teste: **C** `rotas.test.tsx` › `sem sessão qualquer rota do app vai para /entrar`

## CA2: Navegação principal

- **Cenário 2.1**: celular
  - Dado viewport de 360 px
  - Então vejo a barra inferior com exatamente 5 itens: Início, Resolver, Erros, Importar, Mais, cada um com altura e largura de 44 px ou mais
  - E `/mais` lista Anki, Configurações e Sair
  - Teste: **E** `e2e/navegacao.spec.ts` › `celular: barra inferior com 5 itens de 44 px` (projeto `celular`)
- **Cenário 2.2**: PC
  - Dado viewport de 1280 px
  - Então vejo a barra lateral com Início, Resolver, Erros, Importar, Anki, Configurações e Sair, e a barra inferior não aparece
  - Teste: **E** `e2e/navegacao.spec.ts` › `desktop: barra lateral com todos os itens` (projeto `desktop`)
- **Cenário 2.3**: rota atual destacada
  - Quando estou em `/erros`
  - Então o item "Erros" tem `aria-current="page"` e os demais não
  - Teste: **C** `NavegacaoPrincipal.test.tsx` › `marca a rota atual com aria-current`
- **Cenário 2.4**: clicar num item navega
  - Teste: **E** `e2e/navegacao.spec.ts` › `navega por todos os itens e vê cada título`

## CA3: TanStack Query configurado

- **Cenário 3.1**
  - Então `criarQueryClient().getDefaultOptions().queries` tem `refetchOnWindowFocus: true`, `refetchOnReconnect: true`, `staleTime: 30000` e `retry: 1`
  - Teste: **U** `queryClient.test.ts` › `usa os padrões do ADR-0002`

## CA4: Indicador "online" / "sem conexão"

- **Cenário 4.1**
  - Dado `navigator.onLine = true`
  - Então o cabeçalho mostra "online"
  - Quando o evento `offline` dispara (com `navigator.onLine = false`)
  - Então mostra "sem conexão", sem recarregar
  - E volta para "online" com o evento `online`
  - Teste: **C** `IndicadorConexao.test.tsx` › `alterna entre online e sem conexão com os eventos do navegador`
- **Cenário 4.2**
  - Dado o app aberto
  - Quando o Playwright coloca o contexto offline (`context.setOffline(true)`)
  - Então o cabeçalho mostra "sem conexão"; ao voltar (`setOffline(false)`), "online"
  - Teste: **E** `e2e/navegacao.spec.ts` › `indicador reage à perda e à volta da conexão`

## CA5: Aviso de que nada será salvo sem conexão

- **Cenário 5.1**
  - Dado que estou sem conexão
  - Então aparece uma faixa `role="status"` com "Sem conexão. Nada será salvo até a conexão voltar."
  - E ela some quando a conexão volta
  - Teste: **C** `LayoutApp.test.tsx` › `mostra e esconde o aviso de sem conexão`
- **Cenário 5.2**: `useOnline()` devolve `false` offline (para as telas desabilitarem gravação)
  - Teste: **C** `useOnline.test.tsx` › `devolve o estado da conexão e reage aos eventos`

## CA6: Tema claro/escuro

- **Cenário 6.1**: padrão segue o sistema
  - Dado nenhuma preferência salva e `prefers-color-scheme: dark`
  - Então `<html>` tem a classe `dark`
  - Teste: **U** `tema.test.ts` › `sem preferência usa o tema do sistema`
- **Cenário 6.2**: resolver tema efetivo
  - `('claro', sistemaEscuro)` → claro; `('escuro', sistemaClaro)` → escuro; `('sistema', x)` → x
  - Teste: **U** `tema.test.ts` › `resolve o tema efetivo a partir da preferência`
- **Cenário 6.3**: botão alterna e salva
  - Quando clico no botão de tema (rótulo acessível "Usar tema escuro" / "Usar tema claro")
  - Então a classe `dark` alterna e `localStorage['caderno.tema']` guarda a escolha
  - Teste: **C** `BotaoTema.test.tsx` › `alterna o tema e salva a escolha`
- **Cenário 6.4**: a escolha sobrevive ao recarregar, sem piscar o tema errado
  - Quando escolho escuro e recarrego
  - Então `<html>` já tem `dark` no primeiro paint (checar a classe logo após `goto`, antes de esperar o React)
  - Teste: **E** `e2e/navegacao.spec.ts` › `tema escolhido persiste ao recarregar`
- **Cenário 6.5**: voltar a seguir o sistema em Configurações
  - Teste: **C** `PaginaConfiguracoes.test.tsx` › `permite voltar a seguir o tema do sistema`
- **Cenário 6.6**: `localStorage` indisponível não quebra o app (usa `sistema`)
  - Teste: **U** `tema.test.ts` › `sem localStorage cai no tema do sistema`

## CA7: Teclado e foco visível

- **Cenário 7.1**
  - Dado o PC
  - Quando navego só com Tab
  - Então passo por todos os itens da navegação e pelo botão de tema, e cada um mostra contorno de foco (`outline-style` diferente de `none` no elemento focado)
  - E Enter num item navega para a rota
  - Teste: **E** `e2e/navegacao.spec.ts` › `navegação completa por teclado com foco visível` (projeto `desktop`)
