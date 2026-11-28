---
id: E4-01
titulo: Escolher o que resolver: por lote, por tópico, erradas e inéditas
epico: E4: Resolver questões
ordem: 11
estimativa: 1 dia
depende_de: [E3-03]
status: a fazer
issue: 11
---

# E4-01: Escolher o que resolver: por lote, por tópico, erradas e inéditas

**Épico:** E4: Resolver questões · **Ordem:** 11 · **Estimativa:** 1 dia · **Depende de:** E3-03

## Objetivo

Montar a fila de questões a resolver por lote, por tópico, só as que errei ou só as inéditas.

## Referências

PRD E4

## Critérios de aceite

- [ ] Tela `/resolver` oferece: por lote, por tópico (inclui subtópicos), "só as que errei" (questões com registro de erro ativo ou atenção) e "só as inéditas" (sem tentativa).
- [ ] Filtros combináveis com lote ou tópico (ex.: inéditas do lote X).
- [ ] Mostra quantas questões a fila terá antes de começar; fila vazia mostra mensagem clara.
- [ ] A ordem da fila é estável (a do lote ou por `ext_id`) e a fila sobrevive a recarregar a página (estado na URL).
- [ ] As consultas são testadas contra o Supabase local (pgTAP para views/funções, ou teste de integração).

## Fora do escopo

Modo simulado (fase 2).
