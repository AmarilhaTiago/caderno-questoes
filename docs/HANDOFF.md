# HANDOFF: Caderno de Questões e Erros

Atualizado em 28/11/2026, ao fim do E1-03. **Primeiro arquivo para o agente de implementação ler.** Depois dele: `CLAUDE.md` (fluxo obrigatório por card e definição de pronto).

## Próximo card

**E1-04: Deploy (Supabase produção + Vercel)** (issue #4). **Bloqueado pelas pendências P4 e P5 do Tiago** (projeto Supabase de produção e projeto na Vercel; passo a passo abaixo). Antes de começar, o Tiago revisa o que já existe do E1 no S23 e no PC. Quando P4 e P5 estiverem feitos, faça a análise, o `plan.md` e a `spec.md` do E1-04 (passos 1 a 3 do fluxo) e siga. O E1-03 deixou `useSincronizacaoTentativas()` no `LayoutApp`, a lista "Últimas tentativas" na `PaginaInicio` e a convenção de chaves `['tentativas', ...]` / `['estatisticas', ...]` em `funcionalidades/tentativas/consultas.ts`.

Ordem dos próximos (índice completo em `docs/backlog/README.md`):

| Ordem | Card | Issue | Situação |
| --- | --- | --- | --- |
| 1 | E1-01 Login por e-mail e senha | #1 | **feito** |
| 2 | E1-02 Casco do app (rotas, Query, layout, tema, conexão) | #2 | **feito** |
| 3 | E1-03 Sincronização entre aparelhos | #3 | **feito** |
| 4 | E1-04 Deploy (Supabase produção + Vercel) | #4 | **depende do Tiago** (ver "Pendências") |
| 5–7 | E2-01 a E2-03 Edital, importação, concursos/matérias/tópicos | #5–#7 | |
| 8–10 | E3-01 a E3-03 Importar lote e banco de questões | #8–#10 | |
| 11–14 | E4-01 a E4-04 Resolver questões | #11–#14 | |
| 15–18 | E5-01 a E5-04 Registro de erro | #15–#18 | |
| 19–24 | E8-01 a E8-06 Anki e backup | #19–#24 | |
| 25–27 | E6-01 a E6-03 Meus erros e revisão | #25–#27 | |
| 28–30 | E7-01 a E7-03 Painel | #28–#30 | E7-03 é o primeiro corte se atrasar |

Meta: **MVP em uso em 14/12/2026**. Marcos: E1 01/12 · E2 03/12 · E3 05/12 · E4 07/12 · E5 09/12 · E8 11/12 · E6 13/12 · E7 14/12. Ao fechar cada épico, pare e peça a revisão do Tiago no S23 e no PC (CLAUDE.md, passo 8).

## Decisões tomadas

Todas registradas em `docs/PRD.md`, seção 11 (D-01 a D-16), e nos ADRs `docs/adr/0001` a `0009`. As que mais mudam a implementação:

- **Sem offline no MVP** (D-03): só aviso de "sem conexão"; sincronização por recarga ao focar + Realtime em `tentativas`.
- **Login só e-mail e senha**, sem cadastro público (D-04).
- **API do professor só na fase 2**; no MVP, importar lote por arquivo e "Copiar resultado do lote" (D-02).
- **Certo/errado no MVP**, alternativas fixas e gabarito por índice (D-05).
- **Registro de erro:** origem obrigatória em erro, chute certo e dúvida, mas seguir sem origem salva como "não classificado" (D-06, D-06b). Um registro por questão: errar de novo reabre (D-08). Superado automático por 2 acertos com certeza em questões diferentes do mesmo tópico (D-07).
- **Anki:** TSV com coluna de GUID + `.apkg` modelo importado uma vez (ADR-0007, validado com o backend real do Anki). Questões também viram notas, depois da 1ª resposta no app (D-09a/b). Cartão de questão simples; o **interativo** é desejo do Tiago para depois (D-09c).
- **Modelo de dados:** peso por **área** do edital (`concurso_areas`), `lotes`, `cartoes` com `tipo` erro|questão e sem conteúdo copiado (ADR-0004).

## O que está pronto

| Item | Onde | Verificação |
| --- | --- | --- |
| Repositório público, trunk-based | https://github.com/AmarilhaTiago/caderno-questoes | `main` com histórico de commits pequenos |
| Esqueleto do app: Vite 8 + React 19 + TS 6.0, Tailwind 4, ESLint + Prettier, Vitest + Testing Library, Playwright (desktop e celular 360 px), vite-plugin-pwa (manifesto + ícones) | `app/` | `npm run verificar`, `npm --prefix app run e2e` |
| Supabase local: modelo de dados do MVP com RLS em todas as tabelas, triggers (`acertou`, histórico, `updated_at`), Realtime em `tentativas` | `supabase/migrations/20261128200000_modelo_inicial.sql` | `npm run db:test` (18 testes pgTAP), `npm run db:lint` |
| Seed de desenvolvimento: usuário local, concursos `ufms-319` e `ufms-506` com 5 áreas e pesos, matérias, tópicos e 3 questões de exemplo | `supabase/seed.sql` | `npm run db:reset` |
| Tipos TypeScript gerados do banco | `app/src/lib/database.types.ts` | `npm run db:tipos` (o CI falha se estiver desatualizado) |
| Schemas Zod `caderno.lote.v1` e `caderno.edital.v1`, JSON Schema gerado, exemplos e instruções para o professor | `app/src/dominio/formatos/`, `docs/schemas/`, `docs/exemplos/` | 14 testes no Vitest; `npm --prefix app run schemas:verificar` |
| Spike do Anki concluído e decidido | `tools/anki/`, ADR-0007 | ver `tools/anki/README.md` |
| CI no GitHub Actions: job `app` (typecheck, lint, format, Vitest, schemas, build, E2E) e job `banco` (Supabase local, pgTAP, lint, tipos) | `.github/workflows/ci.yml` | verde na `main` |
| `CLAUDE.md`, PRD com decisões, 9 ADRs | raiz, `docs/` | |
| Backlog do MVP: 30 cards de meio dia a um dia, com issue no GitHub | `docs/backlog/`, issues #1 a #30 | |
| Plan + spec dos 3 primeiros cards | `docs/specs/E1-01` a `E1-03` | |

Feito: login por e-mail e senha com rota protegida (E1-01) o casco do app com navegação, tema e indicador de conexão (E1-02) e a sincronização entre aparelhos pelo Realtime (E1-03). Ainda **não** existe: o conteúdo das telas (importação, resolver etc.), projeto Supabase na nuvem, deploy na Vercel.

## Comandos para rodar e testar

Pré-requisitos: Node 22+ (a máquina tem o 24), Docker Desktop aberto, Python 3.12 só para `tools/anki`.

```bash
# uma vez
npm ci && npm ci --prefix app
npx --prefix app playwright install chromium

# banco local
npm run db:start          # sobe o Supabase local (primeira vez baixa as imagens)
npm run db:status         # URL e PUBLISHABLE_KEY para o app/.env.local
npm run db:reset          # recria: migrations + seed
npm run db:test           # pgTAP
npm run db:tipos          # depois de cada migration

# app
cp app/.env.example app/.env.local   # preencher com o db:status
npm run app:dev                      # http://localhost:5173
npm run verificar                    # tudo o que o CI do app roda, menos o E2E
npm --prefix app run e2e             # Playwright (desktop + celular)
```

Usuário local: `tiago@caderno.local` / `senha-local-123`.

## Pegadinhas já conhecidas

- **TypeScript fica no 6.0.x**: o typescript-eslint ainda não suporta o TS 7.
- **npm 11 bloqueia scripts de instalação** de dependências novas (`allowScripts` no `app/package.json`). Se uma dependência precisar de postinstall, rode `npm approve-scripts <pacote>` e faça commit do `package.json`.
- **O config do Supabase é `supabase/config.jsonc`** (CLI 3.x), não `config.toml`. O CLI sugere migrar para o "experimental stack": ignore, não mude sem falar com o Tiago.
- **Publishable key**: o CLI novo expõe `PUBLISHABLE_KEY` (`sb_publishable_...`) no lugar da anon key; o app usa `VITE_SUPABASE_PUBLISHABLE_KEY`.
- **Windows**: o `vite preview` do Playwright precisa de `--host 127.0.0.1` (já configurado). Python com acentos: rode com `PYTHONUTF8=1`.
- **Banco local acumula dados dos E2E** (tentativas na `exemplo-q01`, entre outros). Os testes nunca supõem tabela vazia; `npm run db:reset` limpa quando quiser.
- **Realtime:** use um tópico de canal único por assinatura (o realtime-js reaproveita o canal com o mesmo tópico, e a remoção é assíncrona).
- **`database.types.ts`** é formatado pelo Prettier dentro do `npm run db:tipos`; não edite à mão.
- O gerador de JSON Schema já formata a saída com o Prettier; rode `npm --prefix app run schemas:gerar` depois de mexer nos schemas Zod.

## Pendências que dependem do Tiago

| # | O quê | Quando | Bloqueia |
| --- | --- | --- | --- |
| P1 | Confirmar se os **pesos do concurso 506** (Analista) são iguais aos do 319 (Específicos 20/40, Legislação 10/20, RL 10/20, Português 15/15, Inglês 5/5). Se forem diferentes, corrigir `docs/exemplos/edital-ufms.json` e `supabase/seed.sql` | Quando puder | Nada agora; afeta o painel |
| P2 | Mandar o **edital** ao professor com `docs/exemplos/INSTRUCOES-PROFESSOR.md` e pedir o JSON `caderno.edital.v1` com os tópicos | Até o E2-02 (~03/12) | Uso real do E2 |
| P3 | Pedir ao professor o **lote de Redes I** (20 questões) no formato `caderno.lote.v1` | Até o E3-02 (~05/12) | Aceite real do E3 (até lá há lote de teste) |
| P4 | Criar o **projeto Supabase** de produção (passo a passo abaixo) | Antes do E1-04 (~01/12) | E1-04 |
| P5 | Criar a conta e o projeto na **Vercel** (passo a passo abaixo) | Antes do E1-04 (~01/12) | E1-04 |
| P6 | Ter o **Anki desktop** no PC e o **AnkiDroid** no S23, com sincronização pelo AnkiWeb | Até o E8-04 (~11/12) | Teste real do E8 |
| P7 | **Revisar cada épico** no S23 e no PC quando o agente pedir | Fim de cada épico | Próximo épico |

### P4: criar o projeto Supabase (uns 10 min)

1. Entre em https://supabase.com/dashboard e clique em **New project**.
2. Nome `caderno-questoes`, região **South America (São Paulo)**, plano **Free**. Gere uma senha forte do banco e guarde no seu gerenciador de senhas (ela **nunca** vai para o repositório nem para o chat).
3. **Authentication → Sign In / Providers → Email**: deixe Email ligado e **desligue "Allow new users to sign up"**.
4. **Authentication → Users → Add user → Create new user**: seu e-mail e uma senha de 8+ caracteres, marcando **Auto Confirm User**.
5. **Project Settings → API Keys** (ou "Connect"): anote a **Project URL** e a **publishable key** (`sb_publishable_...`). Essas duas podem ser passadas ao agente; elas são públicas por natureza. **Nunca** passe a *secret key* nem a *service_role*.
6. Para o agente aplicar as migrations, rode você mesmo, na raiz do repositório (no Claude Code, prefixe com `!`):
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref-do-projeto>   # pede a senha do banco do passo 2
   npx supabase db push
   ```
   O `<ref-do-projeto>` é o trecho entre `https://` e `.supabase.co` na Project URL.

### P5: criar o projeto na Vercel (uns 10 min, depois do P4)

1. Entre em https://vercel.com com a sua conta do GitHub (plano **Hobby**).
2. **Add New → Project** → importe `AmarilhaTiago/caderno-questoes`.
3. **Root Directory**: `app` (o framework Vite é detectado sozinho; o `app/vercel.json` já cuida das rotas da SPA).
4. **Environment Variables** (Production e Preview): `VITE_SUPABASE_URL` = Project URL e `VITE_SUPABASE_PUBLISHABLE_KEY` = publishable key, as duas do P4.
5. **Deploy** e anote a URL (`https://caderno-questoes-....vercel.app`).
6. No Supabase: **Authentication → URL Configuration** → **Site URL** = a URL da Vercel; em **Redirect URLs**, adicione a mesma URL.
7. No S23: abra a URL no Chrome → menu ⋮ → **Instalar app**.

Depois disso, cada push na `main` publica sozinho.

## Fora do MVP (não implementar sem falar com o Tiago)

Offline, API e MCP do professor, AnkiConnect, cartão interativo no Anki, simulado, cobertura do edital, Google/link mágico, aulas no app, tempo por questão. Lista completa: PRD, seção 3.
