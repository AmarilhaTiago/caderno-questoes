# ADR-0006: Formatos JSON com Zod como fonte da verdade

- Status: Aceito
- Data: 28/11/2026

## Contexto

O mesmo formato de lote é escrito pelo professor (outro Claude), validado no app e, na fase 2, recebido pela API. O professor precisa de um schema legível; o app precisa de validação com mensagens em português.

## Decisão

- Schemas Zod em `app/src/dominio/formatos/` são a **fonte da verdade**: `caderno.lote.v1` (lote de questões) e `caderno.edital.v1` (concursos, áreas com peso, matérias e tópicos).
- `npm run schemas:gerar` gera o JSON Schema (draft 2020-12) em `docs/schemas/`; `npm run schemas:verificar` roda no CI e falha se o arquivo estiver desatualizado.
- Ajustes em relação ao exemplo do PRD:
  - `banca_estilo` virou `banca`; entrou `ano` (opcional);
  - `gabarito` é índice começando em 0;
  - `certo_errado` não precisa mandar alternativas (são sempre `["Certo", "Errado"]`) e o gabarito é 0 (Certo) ou 1 (Errado);
  - tópico pai por `parent` (ext_id do pai);
  - objetos são `strict`: campo desconhecido é rejeitado, para pegar erro de digitação do professor;
  - ids externos só com minúsculas, números, ponto e hífen.
- O edital tem formato próprio porque carrega pesos e concursos, que não fazem parte de um lote.
- Refinamentos (gabarito dentro das alternativas, ids repetidos, área inexistente) só existem no Zod; o JSON Schema documenta a estrutura.

## Consequências

- Mudança de formato = novo id (`caderno.lote.v2`), mantendo o v1 aceito na importação.
- Exemplos válidos ficam em `docs/exemplos/` e são testados no Vitest.
