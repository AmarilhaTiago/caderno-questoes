---
id: E8-03
titulo: Modelo .apkg com os tipos de nota finais
epico: E8: Anki e backup
ordem: 21
estimativa: meio dia
depende_de: [E8-02]
status: a fazer
issue: 21
---

# E8-03: Modelo .apkg com os tipos de nota finais

**Épico:** E8: Anki e backup · **Ordem:** 21 · **Estimativa:** meio dia · **Depende de:** E8-02

## Objetivo

Um `.apkg` instala, uma única vez, os tipos de nota "Caderno: Erro" e "Caderno: Questão" com templates e CSS legíveis no PC e no AnkiDroid.

## Referências

ADR-0007; D-09c

## Critérios de aceite

- [ ] Script em `tools/anki/` gera `app/public/anki/modelo-caderno.apkg` com os 2 tipos de nota e 1 nota Leia-me de cada tipo.
- [ ] Templates: frente e verso legíveis em tela pequena, com tema escuro do AnkiDroid (`.nightMode`); cartão de questão simples (D-09c).
- [ ] Os templates ficam versionados em arquivos (`tools/anki/templates/`) para o cartão interativo futuro.
- [ ] Validação com `tools/anki`: modelo + TSV do E8-02 importam sem erro.

## Fora do escopo

Cartão interativo (fase 2, D-09c).
