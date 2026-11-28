---
id: E8-05
titulo: Backup JSON completo (exportar)
epico: E8: Anki e backup
ordem: 23
estimativa: meio dia
depende_de: [E8-04]
status: a fazer
issue: 23
---

# E8-05: Backup JSON completo (exportar)

**Épico:** E8: Anki e backup · **Ordem:** 23 · **Estimativa:** meio dia · **Depende de:** E8-04

## Objetivo

Baixar um JSON com todos os dados do Tiago para guardar.

## Referências

PRD E8; seção 9 (Dados)

## Critérios de aceite

- [ ] Schema Zod `caderno.backup.v1` em `app/src/dominio/formatos/` (com JSON Schema gerado) com todas as tabelas do usuário.
- [ ] Botão em Configurações baixa `caderno-backup-AAAA-MM-DD.json`.
- [ ] Teste: o backup gerado a partir do seed valida no schema.
