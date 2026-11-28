---
id: E4-04
titulo: Resultado do lote e "Copiar resultado do lote"
epico: E4: Resolver questões
ordem: 14
estimativa: meio dia
depende_de: [E4-03]
status: a fazer
issue: 14
---

# E4-04: Resultado do lote e "Copiar resultado do lote"

**Épico:** E4: Resolver questões · **Ordem:** 14 · **Estimativa:** meio dia · **Depende de:** E4-03

## Objetivo

Ao terminar a fila, ver acertos, erros e chutes certos, e copiar o resultado para colar no chat do professor.

## Referências

PRD E4 (aceite); D-02; ADR-0005

## Critérios de aceite

- [ ] Tela final mostra: total, acertos, erros, acertos com chute, acertos com dúvida e a lista de questões com o resultado de cada uma.
- [ ] "Copiar resultado do lote" copia um texto Markdown com o resumo e um bloco JSON com, por questão: `ext_id`, resposta (letra), gabarito (letra), acertou e confiança (formato definido no plan e testado no Vitest).
- [ ] Confirmação visual "Copiado" após copiar; fallback para selecionar o texto se a API de clipboard falhar.
- [ ] Também acessível depois, a partir da lista de lotes (usa a última tentativa de cada questão do lote).
