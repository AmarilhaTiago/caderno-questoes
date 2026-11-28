---
id: E3-01
titulo: Função SQL importar_lote idempotente
epico: E3: Banco de questões
ordem: 8
estimativa: 1 dia
depende_de: [E2-01]
status: a fazer
issue: 8
---

# E3-01: Função SQL importar_lote idempotente

**Épico:** E3: Banco de questões · **Ordem:** 8 · **Estimativa:** 1 dia · **Depende de:** E2-01

## Objetivo

Uma função no banco recebe um lote `caderno.lote.v1` validado e cria ou atualiza lote, tópicos e questões pelo `ext_id`, sem duplicar.

## Referências

PRD E3, seção 8; ADR-0004; ADR-0005; ADR-0006

## Critérios de aceite

- [ ] `public.importar_lote(payload jsonb) returns jsonb`, `security invoker`, numa transação.
- [ ] Lote por `ext_id`; tópicos como no `importar_edital` (matéria criada se não existir; liga aos concursos citados); questões por `ext_id`.
- [ ] Certo/errado grava `alternativas = ["Certo","Errado"]` mesmo sem vir no arquivo.
- [ ] Reimportar o mesmo lote não duplica nada; reimportar com enunciado ou regra mudados atualiza a questão (pgTAP).
- [ ] Questão com `topico` que não está no lote nem no banco vai para `rejeitados` com motivo; as demais entram.
- [ ] Relatório `{ lote, criadas, atualizadas, sem_mudanca, rejeitadas: [{ ext_id, motivo }] }`.

## Fora do escopo

Tela (E3-02).

## Notas para o implementador

- Atualizar uma questão já respondida não apaga tentativas. Se o gabarito mudar, as tentativas antigas mantêm o `acertou` gravado na época (anotar no plan).
