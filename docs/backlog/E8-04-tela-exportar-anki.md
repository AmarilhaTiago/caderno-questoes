---
id: E8-04
titulo: Tela Exportar para o Anki
epico: E8: Anki e backup
ordem: 22
estimativa: 1 dia
depende_de: [E8-03]
status: a fazer
issue: 22
---

# E8-04: Tela Exportar para o Anki

**Épico:** E8: Anki e backup · **Ordem:** 22 · **Estimativa:** 1 dia · **Depende de:** E8-03

## Objetivo

Exportar os cartões novos ou alterados (ou todos) num arquivo para importar no Anki, sem duplicar ao reimportar.

## Referências

PRD seção 7 (aceite); ADR-0007

## Critérios de aceite

- [ ] Mostra quantos cartões estão pendentes (erro e questão separados).
- [ ] "Exportar novos e alterados" e "Exportar todos" baixam `caderno-anki-AAAA-MM-DD.txt`.
- [ ] Depois do download, marca `exportado_em = now()` nos cartões exportados.
- [ ] Primeira vez: instruções curtas para baixar e importar o `modelo-caderno.apkg` e como importar o `.txt` (Arquivo → Importar).
- [ ] Aceite do PRD: exportar, importar no Anki, editar a regra no app, exportar de novo e ver a nota atualizada sem duplicata (validado com `tools/anki` no CI local do card e pelo Tiago na revisão).
- [ ] E2E: exportar baixa o arquivo e zera as pendências.

## Fora do escopo

AnkiConnect (fase 2).
