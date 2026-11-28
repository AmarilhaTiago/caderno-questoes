# Backlog do MVP

Um arquivo por card. Siga a coluna **Ordem**; só comece um card com as dependências feitas. Status em cada arquivo (`a fazer` → `feito`). Meta do MVP: **14/12/2026** (D-10). Fluxo por card: `CLAUDE.md`.

Marcos sugeridos: E1 até 01/12 · E2 até 03/12 · E3 até 05/12 · E4 até 07/12 · E5 até 09/12 · E8 até 11/12 · E6 até 13/12 · E7 até 14/12. Primeiro corte se atrasar: E7-03 (D-10).

| Ordem | Card | Issue | Estimativa | Depende de |
| --- | --- | --- | --- | --- |
| 1 | [E1-01: Login por e-mail e senha e rota protegida](E1-01-login-email-senha.md) | #1 | 1 dia | nenhuma |
| 2 | [E1-02: Casco do app: rotas, TanStack Query, layout, tema e indicador de conexão](E1-02-casco-do-app.md) | #2 | 1 dia | E1-01 |
| 3 | [E1-03: Sincronização entre aparelhos em até 10 s](E1-03-sincronizacao-entre-aparelhos.md) | #3 | meio dia | E1-02 |
| 4 | [E1-04: Deploy: Supabase de produção e Vercel](E1-04-deploy-producao.md) | #4 | meio dia | E1-03 |
| 5 | [E2-01: Função SQL importar_edital idempotente](E2-01-importar-edital-sql.md) | #5 | 1 dia | E1-04 |
| 6 | [E2-02: Tela de importação com prévia (edital)](E2-02-tela-importacao-edital.md) | #6 | 1 dia | E2-01 |
| 7 | [E2-03: Tela de concursos, matérias e tópicos](E2-03-concursos-materias-topicos.md) | #7 | 1 dia | E2-02 |
| 8 | [E3-01: Função SQL importar_lote idempotente](E3-01-importar-lote-sql.md) | #8 | 1 dia | E2-01 |
| 9 | [E3-02: Importar lote na tela de importação](E3-02-importar-lote-tela.md) | #9 | meio dia | E3-01, E2-02 |
| 10 | [E3-03: Banco de questões: lista e visualização](E3-03-banco-de-questoes-lista.md) | #10 | 1 dia | E3-02 |
| 11 | [E4-01: Escolher o que resolver: por lote, por tópico, erradas e inéditas](E4-01-listas-para-resolver.md) | #11 | 1 dia | E3-03 |
| 12 | [E4-02: Resolver uma questão: alternativa, confiança, corrigir](E4-02-resolver-questao.md) | #12 | 1 dia | E4-01 |
| 13 | [E4-03: Atalhos de teclado e E2E de 20 questões só pelo teclado](E4-03-atalhos-de-teclado.md) | #13 | meio dia | E4-02 |
| 14 | [E4-04: Resultado do lote e "Copiar resultado do lote"](E4-04-resultado-do-lote.md) | #14 | meio dia | E4-03 |
| 15 | [E5-01: Registro de erro automático a partir da tentativa (SQL)](E5-01-registro-automatico-sql.md) | #15 | 1 dia | E4-02 |
| 16 | [E5-02: Superado automático por evidência](E5-02-superado-automatico.md) | #16 | meio dia | E5-01 |
| 17 | [E5-03: Painel de registro de erro abaixo da explicação](E5-03-painel-de-registro.md) | #17 | 1 dia | E5-01, E4-03 |
| 18 | [E5-04: Registro rápido de questão externa (< 30 s no celular)](E5-04-registro-rapido-externo.md) | #18 | meio dia | E5-03 |
| 19 | [E8-01: Cartões de questão e controle de alterações (SQL)](E8-01-cartoes-de-questao-sql.md) | #19 | meio dia | E5-01 |
| 20 | [E8-02: Gerador do TSV do Anki (função pura)](E8-02-gerador-tsv.md) | #20 | 1 dia | E8-01 |
| 21 | [E8-03: Modelo .apkg com os tipos de nota finais](E8-03-modelo-apkg.md) | #21 | meio dia | E8-02 |
| 22 | [E8-04: Tela Exportar para o Anki](E8-04-tela-exportar-anki.md) | #22 | 1 dia | E8-03 |
| 23 | [E8-05: Backup JSON completo (exportar)](E8-05-backup-exportar.md) | #23 | meio dia | E8-04 |
| 24 | [E8-06: Importar backup com prévia](E8-06-backup-importar.md) | #24 | 1 dia | E8-05, E2-02 |
| 25 | [E6-01: Meus erros: lista agrupada, filtros combináveis e busca](E6-01-meus-erros-lista-filtros.md) | #25 | 1 dia | E5-03 |
| 26 | [E6-02: Trocar status e origem na lista e detalhe do registro](E6-02-meus-erros-acoes.md) | #26 | meio dia | E6-01 |
| 27 | [E6-03: Revisar com a regra oculta](E6-03-revisar.md) | #27 | meio dia | E6-01 |
| 28 | [E7-01: Estatísticas no banco (views do painel)](E7-01-estatisticas-sql.md) | #28 | 1 dia | E5-02 |
| 29 | [E7-02: Tela do painel: contagem, acerto por tópico e pendências](E7-02-painel-tela.md) | #29 | 1 dia | E7-01 |
| 30 | [E7-03: Gráficos do painel: origem dos erros e evolução semanal](E7-03-painel-graficos.md) | #30 | meio dia | E7-02 |
