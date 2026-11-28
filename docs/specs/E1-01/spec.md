# Spec: E1-01, Login por e-mail e senha e rota protegida

Cada critério de aceite do card vira cenários verificáveis. Níveis: **U** = Vitest (função pura), **C** = Vitest + Testing Library (componente, cliente Supabase simulado), **E** = Playwright contra o Supabase local (projetos `desktop` e `celular`, salvo indicação).

Usuário do seed: `tiago@caderno.local` / `senha-local-123`.

## CA1: Entrar com e-mail e senha leva à tela inicial

- **Cenário 1.1**
  - Dado o Supabase local com o seed
  - Quando abro `/entrar`, preencho e-mail e senha corretos e clico em "Entrar"
  - Então vejo a tela inicial (título "Caderno de Questões") e o botão "Sair"
  - Teste: **E** `e2e/auth.spec.ts` › `entra com e-mail e senha e vê a tela inicial`
- **Cenário 1.2**
  - Dado o cliente simulado aceitando as credenciais
  - Quando envio o formulário
  - Então `signInWithPassword` é chamado com `{ email, password }` e o botão fica desabilitado com o texto "Entrando…" até a resposta
  - Teste: **C** `TelaEntrar.test.tsx` › `envia e-mail e senha e mostra Entrando… durante o envio`

## CA2: Senha errada mostra mensagem e não entra

- **Cenário 2.1**
  - Dado o cliente simulado respondendo `invalid_credentials`
  - Quando envio o formulário
  - Então vejo "E-mail ou senha incorretos." num `role="alert"` e continuo em `/entrar`
  - Teste: **C** `TelaEntrar.test.tsx` › `mostra E-mail ou senha incorretos quando a senha está errada`
- **Cenário 2.2**: tradução das mensagens de erro
  - `invalid_credentials` → "E-mail ou senha incorretos."
  - erro de rede → "Não foi possível falar com o servidor. Verifique a conexão e tente de novo."
  - qualquer outro → "Não foi possível entrar. Tente de novo."
  - Teste: **U** `mensagensDeErro.test.ts` › `traduz credenciais inválidas`, `traduz erro de rede`, `usa mensagem genérica para o resto`
- **Cenário 2.3**
  - Dado o Supabase local
  - Quando entro com a senha `errada-123`
  - Então vejo "E-mail ou senha incorretos."
  - Teste: **E** `e2e/auth.spec.ts` › `senha errada mostra mensagem e não entra`
- **Cenário 2.4**: campos vazios não enviam (validação nativa `required` e `type="email"`)
  - Teste: **C** `TelaEntrar.test.tsx` › `não envia com campos vazios`

## CA3: A sessão persiste ao recarregar

- **Cenário 3.1**
  - Dado que entrei
  - Quando recarrego a página
  - Então continuo na tela inicial, sem passar por `/entrar`
  - Teste: **E** `e2e/auth.spec.ts` › `continua logado depois de recarregar`
- **Cenário 3.2**
  - Dado o cliente simulado com sessão salva e `getSession` ainda pendente
  - Quando o app abre
  - Então mostra "Carregando…" e, ao resolver, a tela inicial, sem mostrar a tela de login no meio
  - Teste: **C** `SessaoProvider.test.tsx` › `mostra Carregando… e depois a tela protegida quando há sessão salva`

## CA4: Rota protegida redireciona e volta para a rota pedida

- **Cenário 4.1**
  - Dado que não há sessão
  - Quando acesso uma rota protegida (`/qualquer-rota-protegida` de teste)
  - Então vou para `/entrar`
  - Teste: **C** `RotaProtegida.test.tsx` › `sem sessão redireciona para /entrar`
- **Cenário 4.2**
  - Dado que fui redirecionado de `/qualquer-rota-protegida`
  - Quando entro com sucesso
  - Então volto para `/qualquer-rota-protegida`
  - Teste: **C** `RotaProtegida.test.tsx` › `depois de entrar volta para a rota pedida`
- **Cenário 4.3**
  - Dado que estou logado
  - Quando acesso `/entrar`
  - Então vou para `/`
  - Teste: **C** `RotaProtegida.test.tsx` › `logado em /entrar vai para a tela inicial`
- **Cenário 4.4**
  - Dado um navegador sem sessão
  - Quando abro `/`
  - Então a URL vira `/entrar`
  - Teste: **E** `e2e/auth.spec.ts` › `sem login a tela inicial redireciona para /entrar`

## CA5: Sair encerra a sessão

- **Cenário 5.1**
  - Dado que estou logado
  - Quando clico em "Sair"
  - Então `signOut` é chamado e vou para `/entrar`
  - Teste: **C** `SessaoProvider.test.tsx` › `sair chama signOut e volta para /entrar`
- **Cenário 5.2**
  - Dado que entrei
  - Quando clico em "Sair" e recarrego
  - Então continuo em `/entrar`
  - Teste: **E** `e2e/auth.spec.ts` › `sair encerra a sessão`

## CA6: Teclado e 360 px

- **Cenário 6.1**
  - Dado a tela `/entrar` no projeto `celular` (360 px)
  - Quando uso só Tab, digitação e Enter
  - Então entro com sucesso
  - Teste: **E** `e2e/auth.spec.ts` › `entra usando só o teclado`
- **Cenário 6.2**
  - Dado a tela `/entrar` em 360 px
  - Então campos e botão "Entrar" têm altura de 44 px ou mais e nada transborda na horizontal (`scrollWidth <= clientWidth`)
  - Teste: **E** `e2e/auth.spec.ts` › `alvos de 44 px e sem rolagem horizontal em 360 px`
- **Cenário 6.3**: os campos têm `<label>` associados ("E-mail", "Senha") e `autocomplete` (`email`, `current-password`)
  - Teste: **C** `TelaEntrar.test.tsx` › `campos têm rótulos e autocomplete`

## CA7: Não existe cadastro

- **Cenário 7.1**
  - Dado a tela `/entrar`
  - Então não há texto nem link com "cadastr", "criar conta" ou "registrar" (sem diferenciar maiúsculas)
  - Teste: **C** `TelaEntrar.test.tsx` › `não oferece cadastro`

## CA8: O CI roda o E2E de login contra o Supabase local

- **Cenário 8.1**
  - Dado um push na `main`
  - Quando o job `app` roda
  - Então sobe o Supabase local, exporta `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, faz o build e roda `e2e/auth.spec.ts` com sucesso
  - Verificação: execução verde do workflow `CI` após o push (`gh run watch`)
