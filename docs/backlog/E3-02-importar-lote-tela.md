---
id: E3-02
titulo: Importar lote na tela de importação
epico: E3: Banco de questões
ordem: 9
estimativa: meio dia
depende_de: [E3-01, E2-02]
status: a fazer
issue: 9
---

# E3-02: Importar lote na tela de importação

**Épico:** E3: Banco de questões · **Ordem:** 9 · **Estimativa:** meio dia · **Depende de:** E3-01, E2-02

## Objetivo

Importar um lote do professor pela mesma tela do edital, com prévia e relatório.

## Referências

PRD E3 (aceite); ADR-0005

## Critérios de aceite

- [ ] A tela reconhece `caderno.lote.v1` e mostra a prévia: título do lote, nº de questões novas, atualizadas e sem mudança, e tópicos novos.
- [ ] Questões rejeitadas aparecem com o motivo antes e depois de importar.
- [ ] Aceite do PRD: importar o lote de 20 questões de Redes I e ver todas no tópico certo (usar o lote real quando o professor entregar; até lá, um lote de teste com 20 questões em `app/e2e/fixtures/`).
- [ ] Reimportar o mesmo arquivo mostra 0 novas.
- [ ] E2E cobre importar e reimportar.
