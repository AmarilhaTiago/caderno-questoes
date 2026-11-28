# ADR-0005: Professor por arquivo no MVP; API e MCP na fase 2

- Status: Aceito
- Data: 28/11/2026

## Contexto

O Claude do chat (professor) não consegue chamar qualquer site, porque a rede dele passa por uma lista de permissões. Uma API REST com chave no MVP teria pouco uso real e custaria 2 a 3 cards (chaves, hash, escopos, Edge Function).

## Decisão

- **MVP:** o professor gera um arquivo `caderno.lote.v1` (instruções em `docs/exemplos/INSTRUCOES-PROFESSOR.md`) e o Tiago importa na tela de importação. Depois de resolver o lote, o botão **"Copiar resultado do lote"** copia para a área de transferência um texto (Markdown com um bloco JSON) com, por questão: ext_id, resposta escolhida, gabarito, acertou e confiança, mais o resumo (acertos, erros, chutes certos). O Tiago cola no chat.
- **Fase 2:** API (`POST /v1/lotes`, `GET /v1/estatisticas`, `GET /v1/erros`, `GET /v1/lotes/{id}/resultado`) e conector MCP com as mesmas 4 operações, numa única Edge Function, com a tabela `api_chaves` (hash, escopo `professor`).

## Consequências

- O MVP fica mais curto e não guarda segredo de API.
- A lógica de importar lote (validar, criar ou atualizar por ext_id, relatório do que entrou, mudou ou foi rejeitado) deve ficar num módulo de domínio independente da tela, para ser reaproveitada pela Edge Function na fase 2.
