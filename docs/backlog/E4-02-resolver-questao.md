---
id: E4-02
titulo: Resolver uma questão: alternativa, confiança, corrigir
epico: E4: Resolver questões
ordem: 12
estimativa: 1 dia
depende_de: [E4-01]
status: a fazer
issue: 12
---

# E4-02: Resolver uma questão: alternativa, confiança, corrigir

**Épico:** E4: Resolver questões · **Ordem:** 12 · **Estimativa:** 1 dia · **Depende de:** E4-01

## Objetivo

Fluxo de uma questão: escolher alternativa → marcar confiança → Corrigir → ver gabarito, explicação e regra, com a tentativa gravada.

## Referências

PRD E4; D-05; ADR-0004 (acertou calculado no banco)

## Critérios de aceite

- [ ] "Corrigir" só habilita com alternativa e confiança (certeza, dúvida, chute) escolhidas.
- [ ] Corrigir grava uma linha em `tentativas` (resposta, confiança, `tempo_s` desde que a questão abriu) e usa o `acertou` devolvido pelo banco.
- [ ] Depois de corrigir: alternativa certa e escolhida destacadas (cor e texto, não só cor), explicação e regra visíveis; resposta não pode mais ser trocada.
- [ ] Refazer uma questão já respondida cria outra tentativa (histórico preservado).
- [ ] Certo/errado funciona com 2 botões.
- [ ] "Próxima" avança na fila; abrir a próxima questão leva menos de 200 ms com a fila já carregada (pré-carregar a seguinte).
- [ ] Sem conexão, "Corrigir" fica desabilitado com o aviso do E1-02.
- [ ] E2E: resolver 3 questões com o mouse no projeto `celular`.

## Fora do escopo

Atalhos (E4-03); registro de erro (E5-03).
