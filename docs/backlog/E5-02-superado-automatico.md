---
id: E5-02
titulo: Superado automático por evidência
epico: E5: Registro de erro
ordem: 16
estimativa: meio dia
depende_de: [E5-01]
status: a fazer
issue: 16
---

# E5-02: Superado automático por evidência

**Épico:** E5: Registro de erro · **Ordem:** 16 · **Estimativa:** meio dia · **Depende de:** E5-01

## Objetivo

Um registro vira Superado sozinho quando há prova: 2 acertos com certeza em questões novas do mesmo tópico.

## Referências

PRD E5; D-07; ADR-0004

## Critérios de aceite

- [ ] Após cada tentativa, registros Ativo ou Atenção do tópico viram Superado quando existem 2 tentativas com `acertou` e `confianca = 'certeza'`, em 2 questões diferentes entre si e da questão do erro, do mesmo tópico, com `created_at > ultimo_erro_em`.
- [ ] Registro externo (sem questão) segue a mesma regra pelas questões do tópico.
- [ ] A mudança aparece em `erros_historico`.
- [ ] Acertar 2 vezes a mesma questão, ou acertar com dúvida, não supera (pgTAP).
- [ ] Mudança manual de status continua permitida e não é desfeita pela regra sem evidência nova.

## Fora do escopo

Evidência do Anki (fase 2, D-07).
