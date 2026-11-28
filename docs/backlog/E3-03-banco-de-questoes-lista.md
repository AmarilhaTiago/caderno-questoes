---
id: E3-03
titulo: Banco de questões: lista e visualização
epico: E3: Banco de questões
ordem: 10
estimativa: 1 dia
depende_de: [E3-02]
status: a fazer
issue: 10
---

# E3-03: Banco de questões: lista e visualização

**Épico:** E3: Banco de questões · **Ordem:** 10 · **Estimativa:** 1 dia · **Depende de:** E3-02

## Objetivo

Navegar pelas questões por lote e por tópico e ver uma questão renderizada, sem o gabarito.

## Referências

PRD E3; ADR-0009 (Markdown)

## Critérios de aceite

- [ ] Lista por lote (título, data, nº de questões) e por tópico (árvore com contagem).
- [ ] Abrir uma questão mostra enunciado e alternativas em Markdown (`react-markdown`, sem HTML bruto), com letras A–E; certo/errado mostra "Certo" e "Errado".
- [ ] O gabarito, a explicação e a regra **não** aparecem nesta tela (PRD seção 8).
- [ ] Mostra fonte, banca, ano e tags.
- [ ] Teste de componente garante que HTML no Markdown não é renderizado como HTML.

## Fora do escopo

Editar questão (não pedido no MVP).

## Notas para o implementador

- O componente de exibição de questão será reaproveitado pela tela de resolver (E4-02).
