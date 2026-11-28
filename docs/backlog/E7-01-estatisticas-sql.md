---
id: E7-01
titulo: Estatísticas no banco (views do painel)
epico: E7: Painel
ordem: 28
estimativa: 1 dia
depende_de: [E5-02]
status: a fazer
issue: 28
---

# E7-01: Estatísticas no banco (views do painel)

**Épico:** E7: Painel · **Ordem:** 28 · **Estimativa:** 1 dia · **Depende de:** E5-02

## Objetivo

As contas do painel saem de views ou funções SQL testadas, que o professor também poderá usar na fase 2.

## Referências

PRD E7 (aceite); ADR-0004

## Critérios de aceite

- [ ] Acerto por área, matéria e tópico (nº de tentativas, acertos, %), por concurso.
- [ ] Erros por origem, com a mais frequente.
- [ ] Evolução semanal (segunda a domingo, fuso America/Campo_Grande): questões feitas, % de acerto, registros superados.
- [ ] Pendências: cartões não exportados e registros não classificados.
- [ ] Views com `security_invoker = true` (respeitam a RLS).
- [ ] Aceite do PRD: pgTAP compara cada número com uma consulta direta sobre dados de teste.
