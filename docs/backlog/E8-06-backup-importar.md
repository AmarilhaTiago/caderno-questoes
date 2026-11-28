---
id: E8-06
titulo: Importar backup com prévia
epico: E8: Anki e backup
ordem: 24
estimativa: 1 dia
depende_de: [E8-05, E2-02]
status: a fazer
issue: 24
---

# E8-06: Importar backup com prévia

**Épico:** E8: Anki e backup · **Ordem:** 24 · **Estimativa:** 1 dia · **Depende de:** E8-05, E2-02

## Objetivo

Restaurar um backup: validar, mostrar o que entra e gravar sem duplicar.

## Referências

PRD E8 ("valida o arquivo e mostra o que entra antes de gravar")

## Critérios de aceite

- [ ] A tela de importação reconhece `caderno.backup.v1`, valida e mostra a prévia por tabela (novos e já existentes).
- [ ] Gravar é idempotente (upsert por id); importar o mesmo backup duas vezes não duplica (pgTAP ou teste de integração).
- [ ] Tentativas nunca são alteradas; só as que faltam são inseridas.
- [ ] Confirmação explícita antes de gravar.
