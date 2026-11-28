---
id: E2-02
titulo: Tela de importação com prévia (edital)
epico: E2: Concursos, matérias e tópicos
ordem: 6
estimativa: 1 dia
depende_de: [E2-01]
status: a fazer
issue: 6
---

# E2-02: Tela de importação com prévia (edital)

**Épico:** E2: Concursos, matérias e tópicos · **Ordem:** 6 · **Estimativa:** 1 dia · **Depende de:** E2-01

## Objetivo

Na tela Importar, o Tiago escolhe um arquivo ou cola o JSON, vê os erros em português ou uma prévia do que entra, confirma e vê o relatório.

## Referências

PRD E2, E8 ("mostra o que entra antes de gravar"); ADR-0006

## Critérios de aceite

- [ ] Aceita arquivo `.json` ou texto colado; detecta o formato pelo campo `schema` (`caderno.edital.v1` agora; lote no E3-02).
- [ ] JSON inválido ou fora do schema mostra cada erro com o caminho legível (ex.: "materias[0].areas[0].area: A área ... não existe").
- [ ] A prévia mostra quantos concursos, áreas, matérias e tópicos serão criados ou atualizados antes de gravar.
- [ ] "Importar" chama `importar_edital` e mostra o relatório; "Cancelar" não grava nada.
- [ ] Importar `docs/exemplos/edital-ufms.json` duas vezes: na segunda, o relatório mostra zero criados.
- [ ] Funciona em 360 px e por teclado; E2E cobre o caminho feliz e um arquivo inválido.

## Fora do escopo

Importar lote (E3-02) e backup (E8-06).

## Notas para o implementador

- Modele a tela como genérica (formato → validador → prévia → RPC), porque lote e backup vão reaproveitá-la.
