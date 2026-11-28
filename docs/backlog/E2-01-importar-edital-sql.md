---
id: E2-01
titulo: Função SQL importar_edital idempotente
epico: E2: Concursos, matérias e tópicos
ordem: 5
estimativa: 1 dia
depende_de: [E1-04]
status: a fazer
issue: 5
---

# E2-01: Função SQL importar_edital idempotente

**Épico:** E2: Concursos, matérias e tópicos · **Ordem:** 5 · **Estimativa:** 1 dia · **Depende de:** E1-04

## Objetivo

Uma função no banco recebe um edital `caderno.edital.v1` já validado e cria ou atualiza concursos, áreas, matérias, ligações e tópicos, sem duplicar, numa transação.

## Referências

PRD E2; D-13; ADR-0004; ADR-0006

## Critérios de aceite

- [ ] `public.importar_edital(payload jsonb) returns jsonb`, `security invoker`, roda tudo numa transação.
- [ ] Concursos casam por `slug`; áreas por nome normalizado dentro do concurso; matérias por nome normalizado; tópicos por `ext_id` (pai por `parent`).
- [ ] Importar o mesmo edital duas vezes não cria nenhuma linha nova (aceite do PRD), coberto por pgTAP.
- [ ] Mudar o nome, o peso ou a data no arquivo e reimportar atualiza a linha existente.
- [ ] Retorna um relatório `{ criados: {...}, atualizados: {...}, rejeitados: [{ item, motivo }] }`; `parent` ou área inexistente vira rejeitado, sem abortar o resto.
- [ ] Testes pgTAP cobrem criar, reimportar, atualizar e rejeitar.

## Fora do escopo

Tela de importação (E2-02).

## Notas para o implementador

- A validação de formato é do Zod no cliente; a função confia na estrutura, mas valida referências. Mesmo padrão será usado em `importar_lote` (E3-01) e reaproveitado pela Edge Function na fase 2 (ADR-0005).
