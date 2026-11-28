# Caderno de Questões e Erros

PWA pessoal do Tiago para resolver questões do concurso da UFMS (prova em 17/01/2027), registrar por que errou e mandar cada erro e cada questão para o Anki. Usuário único. Estudar é a prioridade dele: o app poupa tempo dele, nunca consome.

- **Comece por `docs/HANDOFF.md`**: estado atual, próximo card e pendências que dependem do Tiago.
- Requisitos: `docs/PRD.md` (a seção 11, "Decisões", vale sobre o resto do texto).
- Arquitetura e convenções: `docs/adr/` (índice em `docs/adr/README.md`). Antes de contrariar um ADR, pergunte ao Tiago e registre um ADR novo.
- Backlog: `docs/backlog/` (um arquivo por card, campo `ordem`). Plan e spec de cada card: `docs/specs/<ID>/`.
- Tudo em português do Brasil: código de domínio, testes, commits, docs e interface.

## Estrutura

`app/` (React + Vite, `package.json` próprio) · `supabase/` (config, migrations, seed, testes pgTAP) · `docs/` · `tools/anki/` (validação da exportação com o backend real do Anki) · `.github/workflows/ci.yml`.

## Comandos

Na raiz (precisa do Docker Desktop aberto):

| Comando | Faz |
| --- | --- |
| `npm run db:start` / `db:stop` | Sobe/derruba o Supabase local |
| `npm run db:reset` | Recria o banco: migrations + `supabase/seed.sql` |
| `npm run db:test` | Testes pgTAP (`supabase/tests/database/`) |
| `npm run db:tipos` | Regenera `app/src/lib/database.types.ts` (rode após toda migration e faça commit) |
| `npm run db:lint` | Lint do banco |
| `npm run verificar` | typecheck + lint + format:check + Vitest + schemas:verificar + build do app |

Em `app/`: `npm run dev`, `npm test`, `npm run e2e` (Playwright, projetos `desktop` e `celular`), `npm run format`, `npm run schemas:gerar`.

Migration nova: `npx supabase migration new <nome>` na raiz. Usuário local do seed: `tiago@caderno.local` / `senha-local-123`. `app/.env.local` vem de `app/.env.example` + `npm run db:status`.

## Convenções que o ambiente não mostra

- **Segurança mora no banco.** Toda tabela nova tem `user_id uuid not null default auth.uid()`, RLS e política do dono; os testes pgTAP de "RLS e user_id em todas as tabelas" precisam continuar verdes. Regra que não pode depender do cliente (ex.: `acertou`, histórico, superado) é trigger ou função SQL.
- **Zod é a fonte da verdade dos formatos** (`app/src/dominio/formatos/`). Mudou schema → `npm run schemas:gerar` e commit do `docs/schemas/`.
- **`app/src/dominio/`** tem só regras puras (sem React, sem Supabase), testadas no Vitest. Telas e hooks ficam em `app/src/funcionalidades/<area>/`; UI compartilhada em `app/src/componentes/`.
- **Mobile-first**: 360 px, alvos de 44 px, uso com uma mão, navegação completa por teclado no PC, contraste AA. O Tiago tem dificuldade de pinçamento na mão direita: prefira botões grandes a gestos finos.
- Datas em DD/MM/AAAA, fuso `America/Campo_Grande`. Markdown com `react-markdown`, sem HTML bruto.
- Segredos só em `.env.local` e nos painéis (Vercel, Supabase). O repositório é **público**.
- Commits no formato `tipo(escopo): descrição` em português (`feat`, `fix`, `test`, `docs`, `chore`, `ci`, `refactor`), terminando com a linha `Co-Authored-By` do Claude.

## Fluxo obrigatório por card

Um card por vez, na `ordem` do backlog, só com as dependências feitas. Trunk-based: tudo na `main`, sem branch.

1. **Análise.** Leia o card, as seções do PRD e os ADRs que ele cita e o código que vai tocar. Liste cada ambiguidade. Decida sozinho o que tem resposta no PRD, nos ADRs ou num padrão óbvio (anote a decisão e o motivo). Pergunte ao Tiago, com `AskUserQuestion`, só o que muda o comportamento para ele, todas as perguntas de uma vez, cada uma com sua recomendação. *Pronto quando:* nenhuma ambiguidade fica sem decisão registrada.
2. **`docs/specs/<ID>/plan.md`**: decisões do passo 1, arquivos a criar ou alterar, passos em ordem, riscos. *Pronto quando:* outro agente conseguiria executar o plano sem fazer perguntas.
3. **`docs/specs/<ID>/spec.md`** (SDD): cada critério de aceite do card vira um ou mais cenários *Dado / Quando / Então*, cada um com o nome do teste e o nível (Vitest, Testing Library, pgTAP ou Playwright). *Pronto quando:* todo critério de aceite aponta para pelo menos um teste.
4. **Testes primeiro.** Escreva os testes da spec e veja-os falhar pelo motivo certo (*red*).
5. **Implementação** mínima até os testes passarem (*green*); refatore com tudo verde.
6. **Verificação.** `npm run verificar`, `npm run db:test` (se tocou no banco) e `npm --prefix app run e2e` (se tocou em fluxo de tela), todos verdes **com a saída lida**, não presumida.
7. **Commit e push.** Commits pequenos na `main` (pode haver mais de um por card). No último: marque `status: feito` no card, atualize o "Próximo card" do `docs/HANDOFF.md` e feche a issue com `Closes #N` na mensagem. Depois do push, confira o CI com `gh run watch`. *Main vermelha é prioridade zero.*
8. **Fim de épico.** Quando o último card de um épico fica pronto, pare. Escreva ao Tiago o que testar no celular (S23) e no PC, com o passo a passo, e espere o ok antes de começar o próximo épico.

## Definição de pronto

- [ ] Todos os critérios de aceite do card atendidos, cada um coberto por teste automatizado que passa.
- [ ] `plan.md` e `spec.md` do card commitados em `docs/specs/<ID>/`.
- [ ] `npm run verificar` verde; `db:test` e `e2e` verdes quando o card toca banco ou tela.
- [ ] Migration nova com RLS, teste pgTAP e `database.types.ts` regenerado.
- [ ] Tela nova usável em 360 px e por teclado.
- [ ] Nenhum segredo, nenhum `console.log` de depuração, nenhum teste pulado (`.skip`/`.only`).
- [ ] Push feito e CI verde na `main`; card com `status: feito`; HANDOFF atualizado.
