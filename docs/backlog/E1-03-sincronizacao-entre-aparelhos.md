---
id: E1-03
titulo: Sincronização entre aparelhos em até 10 s
epico: E1: Conta e sincronização
ordem: 3
estimativa: meio dia
depende_de: [E1-02]
status: a fazer
issue: 3
---

# E1-03: Sincronização entre aparelhos em até 10 s

**Épico:** E1: Conta e sincronização · **Ordem:** 3 · **Estimativa:** meio dia · **Depende de:** E1-02

## Objetivo

Uma tentativa gravada num aparelho aparece no outro em até 10 s, sem recarregar a página.

## Referências

PRD E1 (aceite); D-03; ADR-0002

## Critérios de aceite

- [ ] Hook `useSincronizacaoTentativas` assina o Realtime de `tentativas` (INSERT, filtrado pelo usuário) e invalida as consultas de tentativas e estatísticas.
- [ ] E2E com dois contextos de navegador logados no mesmo usuário: tentativa inserida pelo contexto A aparece numa lista de "últimas tentativas" (mínima, na tela inicial) do contexto B em até 10 s.
- [ ] A assinatura é encerrada no logout e refeita ao reconectar.
- [ ] Voltar o foco para a janela recarrega os dados (refetchOnWindowFocus) — coberto por teste de componente.

## Fora do escopo

Realtime em outras tabelas (só se algum card precisar).

## Notas para o implementador

- Como o E4 ainda não existe, o E2E insere a tentativa direto pelo `supabase-js` no contexto A.
- Plan e spec prontos em `docs/specs/E1-03/`.
