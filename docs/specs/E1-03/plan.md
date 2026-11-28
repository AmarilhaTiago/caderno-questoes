# Plan: E1-03, Sincronização entre aparelhos em até 10 s

Card: `docs/backlog/E1-03-sincronizacao-entre-aparelhos.md` · Referências: PRD E1 (aceite), D-03, ADR-0002, ADR-0004.

## Decisões (análise feita pelo tech lead em 28/11/2026)

| # | Ambiguidade | Decisão | Motivo |
| --- | --- | --- | --- |
| 1 | Onde ver a tentativa no outro aparelho, se o E4 ainda não existe | Seção "Últimas tentativas" na tela Início: as 5 mais recentes, cada uma com o `ext_id` da questão, "acertou"/"errou", a confiança e a hora (HH:MM, fuso America/Campo_Grande). Vazia: "Nenhuma questão resolvida ainda." | Precisa de um lugar observável; vira parte do painel depois (E7) |
| 2 | Chaves de consulta | Convenção `['tentativas', ...]` para tudo de tentativas e `['estatisticas', ...]` para o painel; a lista usa `['tentativas', 'ultimas']` | Invalidar por prefixo cobre telas futuras |
| 3 | Mecanismo | `supabase.channel('tentativas:<uid>').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tentativas', filter: 'user_id=eq.<uid>' }, ...)`; no evento: `invalidateQueries({ queryKey: ['tentativas'] })` e `['estatisticas']` | A tabela já está na publicação `supabase_realtime` (migration inicial); a RLS se aplica ao Realtime com o JWT do usuário |
| 4 | Onde montar a assinatura | Hook `useSincronizacaoTentativas()` chamado no `LayoutApp` (só existe logado); cleanup com `supabase.removeChannel(canal)` no desmontar e quando o `user.id` muda | Logout desmonta o layout e encerra a assinatura |
| 5 | Reconexão | O cliente Realtime reconecta sozinho; além disso, no evento `online` do navegador o hook invalida `['tentativas']` (cobre eventos perdidos enquanto estava offline) | Sem estado perdido |
| 6 | Teste do refetch ao focar | Teste de componente com `focusManager.setFocused(false/true)` do TanStack Query e contagem de chamadas da função de busca | Determinístico, sem depender do navegador |
| 7 | E2E com dois aparelhos | Dois `browser.newContext()`. O contexto B entra pela tela e fica no Início. O "aparelho A" é um cliente `supabase-js` no próprio teste (Node), logado com o usuário do seed, que insere uma tentativa na questão `exemplo-q01` do seed. B precisa mostrar a tentativa em até 10 s (`expect(...).toBeVisible({ timeout: 10_000 })`) sem `reload` | O E4 ainda não existe; mede exatamente o aceite do PRD |
| 8 | Identificar a tentativa no E2E | Cada item da lista tem `data-tentativa-id`; o teste procura pelo id devolvido no insert | Robusto com tentativas acumuladas no banco local |
| 9 | Variáveis no E2E (Node) | O teste lê `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` de `process.env` (carregadas pelo `playwright.config.ts` no E1-01) | Sem duplicar configuração |

Nenhuma pergunta ao Tiago.

## Arquivos

Criar:
- `app/src/funcionalidades/tentativas/consultas.ts` (`chavesTentativas`, `buscarUltimasTentativas(cliente)`), `useUltimasTentativas.ts`, `useSincronizacaoTentativas.ts`, `UltimasTentativas.tsx`
- Testes: `useSincronizacaoTentativas.test.tsx`, `UltimasTentativas.test.tsx`, `refetchAoFocar.test.tsx`
- `app/e2e/sincronizacao.spec.ts`

Alterar:
- `app/src/componentes/layout/LayoutApp.tsx` (chamar o hook), `app/src/funcionalidades/inicio/PaginaInicio.tsx` (seção "Últimas tentativas")
- `app/src/test/clienteFalso.ts` (simular `channel().on().subscribe()` e `removeChannel`)

## Passos

1. Testes C da spec (red).
2. Implementar consultas, hooks e componente (green).
3. E2E `sincronizacao.spec.ts` com o Supabase local (Realtime precisa estar ligado: não excluir `realtime` no `supabase start`).
4. `npm run verificar`, `npm run db:test` e E2E verdes.

## Riscos

- O filtro `user_id=eq.<uid>` exige que o canal seja criado depois da sessão existir; o hook espera `sessao` antes de assinar.
- No CI, o `supabase start` do job `app` (E1-01) não pode excluir `realtime`.
- Tentativas inseridas no banco local se acumulam entre execuções; o teste nunca assume lista vazia.

## Notas da implementação (28/11/2026)

- **Tópico único por assinatura** (`tentativas:<uid>:<n>`): o realtime-js devolve o canal existente quando o tópico se repete, e o `removeChannel` é assíncrono. Com o tópico fixo, a remontagem do `StrictMode` (o `LayoutApp` monta já com sessão) pegava o canal antigo, já assinado, e o `.on(...)` lançava erro. O duplo `clienteFalso` imita esse comportamento, e o teste `no StrictMode (montar, desmontar, montar) cria um canal novo e assinado` cobre o caso.
- **Status `SUBSCRIBED` também invalida** `['tentativas']` e `['estatisticas']`: cobre eventos perdidos entre a primeira busca e a assinatura e a cada reconexão do Realtime (complementa a decisão 5).
- **`data-sincronizacao`** (`desligada` | `conectando` | `ativa`) no elemento raiz do `LayoutApp`: o E2E espera `ativa` antes de o "aparelho A" inserir, para não depender de tempo.
- **Hora** com `formatarHora()` em `lib/datas.ts` (fuso `America/Campo_Grande`, testada no Vitest). Confiança exibida em português (`dúvida`).
- **E2E de sincronização** roda nos dois projetos (cada um procura o id que inseriu); verificado que ele falha em 10 s se o ouvinte do Realtime for desligado.
- **pgTAP:** o teste de `acertou` passou a conferir só a tentativa que ele insere (`with nova as (insert ... returning)`), porque o E2E deixa tentativas na `exemplo-q01` do banco local; antes, rodar o E2E e depois o `db:test` localmente quebrava (no CI os jobs usam bancos separados).
- **Refetch ao focar:** o teste usa o `criarQueryClient()` real e avança o `Date.now()` além do `staleTime` de 30 s; um segundo teste confirma que não recarrega com dados frescos.
