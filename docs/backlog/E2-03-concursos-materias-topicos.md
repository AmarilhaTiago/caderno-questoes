---
id: E2-03
titulo: Tela de concursos, matérias e tópicos
epico: E2: Concursos, matérias e tópicos
ordem: 7
estimativa: 1 dia
depende_de: [E2-02]
status: a fazer
issue: 7
---

# E2-03: Tela de concursos, matérias e tópicos

**Épico:** E2: Concursos, matérias e tópicos · **Ordem:** 7 · **Estimativa:** 1 dia · **Depende de:** E2-02

## Objetivo

Ver a árvore concurso → área → matéria → tópico e criar ou renomear matérias e tópicos à mão, sem duplicar.

## Referências

PRD E2; ADR-0004

## Critérios de aceite

- [ ] Lista os concursos com data da prova e, para cada um, as áreas (nº de questões e pontos), as matérias de cada área e a árvore de tópicos.
- [ ] Criar matéria (escolhendo concurso e área) e criar tópico (escolhendo matéria e, opcionalmente, o pai).
- [ ] Renomear matéria e tópico.
- [ ] Nome repetido (sem acento e sem caixa) mostra "Já existe ... com esse nome." em vez de erro técnico.
- [ ] Editar a data da prova de um concurso.
- [ ] Usável em 360 px; testes de componente para criar, renomear e duplicado; um E2E do caminho feliz.

## Fora do escopo

Excluir concurso, área, matéria ou tópico (não pedido no MVP).
