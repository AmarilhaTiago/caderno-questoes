# Spec: E1-03, Sincronização entre aparelhos em até 10 s

Níveis: **C** = Vitest + Testing Library com cliente Supabase simulado e `QueryClient` de teste; **E** = Playwright contra o Supabase local (projeto `desktop`).

## CA1: Realtime de `tentativas` invalida as consultas

- **Cenário 1.1**: assina com o filtro do usuário
  - Dado uma sessão com `user.id = U`
  - Quando o `LayoutApp` monta
  - Então o cliente cria um canal e registra `postgres_changes` com `{ event: 'INSERT', schema: 'public', table: 'tentativas', filter: 'user_id=eq.U' }` e chama `subscribe()`
  - Teste: **C** `useSincronizacaoTentativas.test.tsx` › `assina INSERT em tentativas filtrando pelo usuário`
- **Cenário 1.2**: evento invalida as consultas
  - Dado consultas em cache com chaves `['tentativas', 'ultimas']` e `['estatisticas', 'x']`
  - Quando chega um evento INSERT
  - Então as duas ficam invalidadas (`isInvalidated` ou nova chamada da função de busca)
  - Teste: **C** `useSincronizacaoTentativas.test.tsx` › `evento de INSERT invalida tentativas e estatisticas`
- **Cenário 1.3**: lista de últimas tentativas
  - Dado 7 tentativas
  - Então a seção "Últimas tentativas" mostra as 5 mais recentes, cada uma com `ext_id`, "acertou"/"errou", confiança e hora HH:MM no fuso America/Campo_Grande, e `data-tentativa-id`
  - E sem tentativas mostra "Nenhuma questão resolvida ainda."
  - Teste: **C** `UltimasTentativas.test.tsx` › `mostra as 5 mais recentes`, `mostra mensagem quando vazia`

## CA2: Outro aparelho vê a tentativa em até 10 s

- **Cenário 2.1**
  - Dado o contexto B logado na tela Início
  - Quando o "aparelho A" (cliente `supabase-js` no teste, logado como o usuário do seed) insere uma tentativa na questão `exemplo-q01`
  - Então o item com `data-tentativa-id` igual ao id inserido aparece no contexto B em até 10 s, sem recarregar a página
  - Teste: **E** `e2e/sincronizacao.spec.ts` › `tentativa feita em outro aparelho aparece em até 10 s`

## CA3: Assinatura encerrada no logout e refeita ao reconectar

- **Cenário 3.1**: logout encerra
  - Dado o layout montado com o canal assinado
  - Quando a sessão termina (layout desmonta)
  - Então `removeChannel` é chamado com o canal
  - Teste: **C** `useSincronizacaoTentativas.test.tsx` › `remove o canal ao desmontar`
- **Cenário 3.2**: troca de usuário refaz a assinatura
  - Quando `user.id` muda de U1 para U2
  - Então o canal de U1 é removido e um canal com `filter: 'user_id=eq.U2'` é criado
  - Teste: **C** `useSincronizacaoTentativas.test.tsx` › `refaz a assinatura quando o usuário muda`
- **Cenário 3.3**: volta da conexão recarrega
  - Quando o evento `online` do navegador dispara
  - Então `['tentativas']` é invalidada
  - Teste: **C** `useSincronizacaoTentativas.test.tsx` › `invalida tentativas quando a conexão volta`

## CA4: Voltar o foco recarrega os dados

- **Cenário 4.1**
  - Dado `useUltimasTentativas` montado e já carregado, com os dados velhos (passado o `staleTime`)
  - Quando a janela perde e recupera o foco (`focusManager.setFocused(false)` e depois `true`)
  - Então a função de busca é chamada de novo
  - Teste: **C** `refetchAoFocar.test.tsx` › `recarrega as tentativas ao voltar o foco`
