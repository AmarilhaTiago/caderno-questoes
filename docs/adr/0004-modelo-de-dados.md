# ADR-0004: Modelo de dados: áreas, lotes, erro único por questão, cartões

- Status: Aceito
- Data: 28/11/2026
- Migration: `supabase/migrations/20261128200000_modelo_inicial.sql`; testes: `supabase/tests/database/modelo.test.sql`

## Contexto

O modelo da seção 5 do PRD tinha lacunas para implementar sem chute:

1. O peso do edital é por **área** (Conhecimentos Específicos = 20 questões, 40 pontos), mas o lote do professor usa matérias como "Redes de Computadores", que ficam dentro de Específicos.
2. `questoes.lote` era texto, mas o app precisa do título e da data da aula para listar e para o "Copiar resultado do lote".
3. As decisões do grilling (D-07, D-08, D-09a) pedem um registro por questão e cartões de questão além dos de erro.

## Decisão

- **Multiusuário por `user_id` + RLS em todas as tabelas**, mesmo com usuário único. `user_id` tem `default auth.uid()`, então o cliente não precisa mandar.
- **`concurso_areas`** (nome, n_questoes, pontos, eliminatoria) guarda o peso; **`concurso_materia`** liga a matéria a uma área do concurso. `concursos` ganhou `slug` (`ufms-319`), que é como o lote se refere a eles.
- **`lotes`** (ext_id, titulo, data) e `questoes.lote_id`.
- Nomes de matéria, área e tópico têm coluna gerada `nome_normalizado = public.normalizar(nome)` (sem acento, sem caixa) com índice único: importar de novo não duplica.
- **`tentativas`** é imutável (sem UPDATE/DELETE pela RLS) e `acertou` é **calculado por trigger** a partir do gabarito, ignorando o que o cliente mandar.
- **`erros`**: um registro por questão do banco (índice único parcial em `questao_id`); errar de novo **reabre** o registro (status volta para ativo, `ultimo_erro_em` atualizado). Questão externa (registro rápido) tem `questao_id` nulo e exige `frente_cartao` e `fonte_externa`. Status inicial: ativo para erro e acerto no chute; atenção para acerto com dúvida (regra aplicada no card do E5). Origem padrão `nao_classificado` (pendente).
- **`erros_historico`** é escrito só por trigger (`SECURITY DEFINER`) quando status ou origem mudam.
- **`cartoes`**: `tipo` = `erro` | `questao`, com `erro_id` ou `questao_id` (um cartão por registro e um por questão). O conteúdo **não é copiado** para a tabela: é montado na exportação a partir do erro ou da questão. Pendente de exportação = `exportado_em is null or alterado_em > exportado_em`; manter `alterado_em` atualizado quando o erro ou a questão mudarem é tarefa do card do E8 (trigger).
- `guid_anki` = `cq-` + 32 hex, gerado no banco e nunca alterado.
- Fora do MVP (criadas quando a fase chegar): `api_chaves`, `anki_revisoes`, `simulados` e `tentativas.simulado_id`.
- Regra de **superado automático** (D-07), a implementar no E5 como função SQL: um registro ativo/atenção vira superado quando existem 2 tentativas com `acertou` e `confianca = 'certeza'`, em 2 questões **diferentes entre si e da questão do erro**, do **mesmo tópico**, com `created_at > ultimo_erro_em`. A mudança passa pelo histórico.

## Consequências

- As consultas do painel agrupam por área do concurso → matéria → tópico.
- FKs entre tabelas não checam o dono (as RLS impedem ler dado alheio e os ids são UUID); aceitável para usuário único.
- Toda migration nova precisa manter os testes de "RLS em todas as tabelas" e "user_id em todas as tabelas" verdes.
