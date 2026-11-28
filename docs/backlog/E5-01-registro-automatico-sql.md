---
id: E5-01
titulo: Registro de erro automático a partir da tentativa (SQL)
epico: E5: Registro de erro
ordem: 15
estimativa: 1 dia
depende_de: [E4-02]
status: a fazer
issue: 15
---

# E5-01: Registro de erro automático a partir da tentativa (SQL)

**Épico:** E5: Registro de erro · **Ordem:** 15 · **Estimativa:** 1 dia · **Depende de:** E4-02

## Objetivo

Toda tentativa errada, ou certa com dúvida ou chute, cria ou reabre o registro de erro e o cartão de erro, no banco.

## Referências

PRD E5; D-06; D-08; ADR-0004

## Critérios de aceite

- [ ] Trigger `after insert` em `tentativas` (ou função chamada pelo app, decidir no plan): erro → registro Ativo; acerto no chute → Ativo; acerto com dúvida → Atenção; acerto com certeza → nada.
- [ ] O registro nasce com `topico_id` e `regra` da questão, `tentativa_id` e origem `nao_classificado`.
- [ ] Questão que já tem registro: o registro é reaberto (status Ativo, `ultimo_erro_em = now()`, `tentativa_id` novo), nunca duplicado (D-08). Acerto com dúvida num registro superado volta para Atenção.
- [ ] Cada registro novo ganha um cartão `tipo = erro` (um só, mesmo reaberto) com `alterado_em` atualizado na reabertura.
- [ ] pgTAP cobre os 4 casos de confiança × acerto, a reabertura e o histórico de status.

## Fora do escopo

Superado automático (E5-02); tela (E5-03).
