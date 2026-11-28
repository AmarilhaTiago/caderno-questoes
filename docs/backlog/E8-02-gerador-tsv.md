---
id: E8-02
titulo: Gerador do TSV do Anki (função pura)
epico: E8: Anki e backup
ordem: 20
estimativa: 1 dia
depende_de: [E8-01]
status: a fazer
issue: 20
---

# E8-02: Gerador do TSV do Anki (função pura)

**Épico:** E8: Anki e backup · **Ordem:** 20 · **Estimativa:** 1 dia · **Depende de:** E8-01

## Objetivo

Uma função TypeScript monta o arquivo TSV com as notas de erro e de questão, no formato validado no spike.

## Referências

PRD seção 7; ADR-0007; tools/anki/README.md

## Critérios de aceite

- [ ] Em `app/src/dominio/anki/`: recebe os cartões com os dados de erro ou questão e devolve o texto do TSV com o cabeçalho do ADR-0007.
- [ ] Campos na ordem dos tipos de nota `Caderno: Erro` e `Caderno: Questão`; Markdown convertido para HTML; alternativas como `<ol type="A">`; gabarito como letra.
- [ ] Baralho `Concursos::<Matéria>::<Tópico>`; tags `concurso::<slug>`, `origem::<origem>`, `fonte::<fonte normalizada>`, `tipo::erro|questao`.
- [ ] Escape: valor com tab, aspas ou quebra de linha entre aspas duplas, com `"` duplicada; `\n` vira `<br>`.
- [ ] Campo Link com a URL do app para o erro ou a questão (base vinda de `import.meta.env` ou `location.origin`).
- [ ] Vitest com snapshot de um arquivo de exemplo e casos de escape.
- [ ] Validação real: o arquivo gerado é importado, alterado e reimportado com `tools/anki` sem duplicar (script `validar_export.py` adaptado do spike).

## Fora do escopo

Tela (E8-04).
