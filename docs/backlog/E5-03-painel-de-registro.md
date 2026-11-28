---
id: E5-03
titulo: Painel de registro de erro abaixo da explicação
epico: E5: Registro de erro
ordem: 17
estimativa: 1 dia
depende_de: [E5-01, E4-03]
status: a fazer
issue: 17
---

# E5-03: Painel de registro de erro abaixo da explicação

**Épico:** E5: Registro de erro · **Ordem:** 17 · **Estimativa:** 1 dia · **Depende de:** E5-01, E4-03

## Objetivo

Logo depois de corrigir, classificar a origem com uma tecla ou um toque e, se quiser, completar o registro, sem quebrar o ritmo.

## Referências

PRD E5; D-06; D-06b

## Critérios de aceite

- [ ] Aparece abaixo da explicação quando a tentativa gera registro (não aparece em acerto com certeza).
- [ ] Mostra matéria, tópico, resposta dada e gabarito já preenchidos.
- [ ] Origem por toque (4 botões grandes) ou tecla no PC (atalhos definidos no plan, sem conflito com os do E4-03), salvando na hora.
- [ ] Regra pré-preenchida com a regra da questão e editável; "o que entendi errado" e "como evitar" opcionais.
- [ ] Ir para a próxima sem escolher a origem mantém `nao_classificado` (D-06b), sem bloquear.
- [ ] Editar o registro atualiza `alterado_em` do cartão de erro.
- [ ] E2E: errar uma questão, classificar pelo teclado e seguir; errar outra e seguir sem classificar (fica pendente).
