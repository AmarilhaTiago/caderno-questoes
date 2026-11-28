---
id: E6-01
titulo: Meus erros: lista agrupada, filtros combináveis e busca
epico: E6: Meus erros e revisão
ordem: 25
estimativa: 1 dia
depende_de: [E5-03]
status: a fazer
issue: 25
---

# E6-01: Meus erros: lista agrupada, filtros combináveis e busca

**Épico:** E6: Meus erros e revisão · **Ordem:** 25 · **Estimativa:** 1 dia · **Depende de:** E5-03

## Objetivo

Encontrar qualquer registro de erro rápido, com os mesmos resultados no PC e no celular.

## Referências

PRD E6 (aceite)

## Critérios de aceite

- [ ] Lista agrupada por matéria → tópico, com contagem por grupo.
- [ ] Filtros combináveis: concurso, matéria, tópico, status, origem, confiança, fonte, período; busca no texto (frente, regra, enunciado, entendi errado, como evitar).
- [ ] Filtros e busca ficam na URL (o mesmo link dá o mesmo resultado no PC e no celular).
- [ ] Atalho "Pendentes" para os não classificados.
- [ ] A consulta roda no banco (não filtra no cliente); teste de integração compara filtro combinado com SQL direto.
- [ ] Usável em 360 px (filtros num painel recolhível).
