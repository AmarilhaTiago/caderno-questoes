---
id: E8-01
titulo: Cartões de questão e controle de alterações (SQL)
epico: E8: Anki e backup
ordem: 19
estimativa: meio dia
depende_de: [E5-01]
status: a fazer
issue: 19
---

# E8-01: Cartões de questão e controle de alterações (SQL)

**Épico:** E8: Anki e backup · **Ordem:** 19 · **Estimativa:** meio dia · **Depende de:** E5-01

## Objetivo

Toda questão ganha seu cartão do Anki depois da primeira resposta, e qualquer mudança no erro ou na questão marca o cartão para reexportar.

## Referências

D-09a; D-09b; ADR-0004; ADR-0007

## Critérios de aceite

- [ ] Primeira tentativa de uma questão cria o cartão `tipo = questao` (um só por questão).
- [ ] Atualizar campos de questão que vão para o Anki (enunciado, alternativas, gabarito, explicação, regra, fonte) atualiza `alterado_em` do cartão de questão.
- [ ] Atualizar campos de erro que vão para o Anki (regra, frente, como evitar, origem, tópico) atualiza `alterado_em` do cartão de erro.
- [ ] View ou função `cartoes_pendentes` = `exportado_em is null or alterado_em > exportado_em`.
- [ ] pgTAP cobre criação, alteração e pendência.
