# PRD: Caderno de Questões e Erros

Versão de 28/11/2026 · Autor: Tiago Amarilha Rodrigues · Revisado após o grilling em 28/11/2026 (ver seção 11, "Decisões")

> Concurso alvo: **UFMS, edital PROGEP 152/2026, banca FAPEC, prova em 17/01/2027**. Foco principal no **Técnico em TI (319)**, onde está a vaga PCD direta; o **Analista de TI, Desenvolvimento de Software (506)** é a segunda prova, no mesmo dia. O TRF3 saiu do escopo.

## 1. Resumo

Um app web próprio (PWA) onde o Tiago resolve questões de concurso, registra por que errou e transforma cada erro em cartão do Anki, sem redigitar nada no chat. O professor (Claude) lança as questões direto no app e lê o desempenho para planejar as próximas aulas.

**Usuários**

| Quem | O que faz no app |
| --- | --- |
| Tiago (único usuário humano) | Resolve questões, marca confiança, classifica erros, revisa, exporta para o Anki. Usa PC Windows, MacBook e celular. |
| Professor (Claude, em outro chat) | Publica lotes de questões; lê estatísticas de acerto por tópico para decidir o que ensinar. |
| Agente de desenvolvimento (Claude Code) | Constrói o app a partir deste PRD. |

**Problema.** Hoje as questões chegam pelo chat, as respostas voltam pelo chat e os erros viram cartões à mão. Isso gasta tempo, espalha o histórico e não mostra onde ele mais erra.

**Objetivo.** Até a prova da UFMS (17/01/2027), todas as questões novas são resolvidas no app e todo erro vira cartão no Anki com menos de 1 minuto de trabalho manual.

## 2. O projeto de referência e o que muda

O "Caderno de Erros, Níkolas Sousa" (prompt de um usuário leigo, enviado pelo Tiago) é um bom ponto de partida: a taxonomia de origem do erro, a revisão com correção oculta e o histórico preservado ficam. A mudança principal é sair de um caderno onde tudo é digitado à mão para um banco de questões em que o erro nasce da própria resposta.

| Tema | Referência | Nosso app | Por quê |
| --- | --- | --- | --- |
| Entrada de dados | O usuário digita cada erro do zero | O erro é criado ao errar uma questão, já com matéria, tópico, enunciado e gabarito | Meta da referência: "sem gastar tempo excessivo alimentando o sistema" |
| Questões | Só um campo de referência (número, banca, link) | Banco de questões com alternativas, gabarito, explicação e fonte, publicado pelo professor | Resolver no app, não no chat |
| Confiança | Não existe | Certeza, dúvida ou chute, marcado antes de corrigir; chute certo vira erro latente | Acerto no chute esconde lacuna |
| Origem do erro | 4 opções, obrigatória, editável | Mantém as 4 (desconhecimento, confusão, esquecimento, interpretação) + "Não classificado" para registros antigos | Já está bem definida |
| Prioridade e "superado" | O usuário marca à mão | Calculada pela evidência: superado após acertar com certeza 2 questões novas do tópico; ajuste manual continua possível | "Superado" precisa de prova, não de sensação |
| Revisão espaçada | "Segundo ciclo" manual | O Anki cuida dos intervalos; o app traz o desempenho de volta (fase 2) | Não reinventar o algoritmo do Anki |
| Edital | Matérias livres | Matérias e tópicos ligados ao edital de cada concurso, com peso e data da prova | Mostrar cobertura do edital e onde estão os pontos |
| Simulado | Não existe | Modo prova cronometrado, no formato da banca | Treinar tempo e fadiga |
| Armazenamento | localStorage + sincronização não especificada | Supabase (login, Postgres, sync) com cache offline | PC, Mac e celular com os mesmos dados |
| Visual | Caricatura, 30 frases motivacionais | Sem caricatura; frase motivacional opcional e discreta | Foco em velocidade de uso |
| Backup | JSON | JSON mantido, mais exportação para o Anki | Portabilidade |

## 3. Escopo e fases

O MVP precisa estar em uso cedo o bastante para render nas semanas antes da prova de 17/01. **Meta confirmada: 14/12/2026 (D-10).** Tudo que não ajuda a resolver questões e revisar erros fica para depois.

**Fase 1: MVP**

1. Login (e-mail e senha) e sincronização entre aparelhos, **sem offline** (D-03, D-04).
2. Concursos, matérias e tópicos (com importação do edital em JSON).
3. Banco de questões e importação de questões em JSON, inclusive certo/errado (D-05).
4. Resolver questões: escolher alternativa, marcar confiança, corrigir, ver explicação.
5. Registro de erro automático, com origem, correção, "como evitar" e cartão (frente/verso).
6. Registro rápido de erro de questão externa (prova antiga da FAPEC, Esquadrão Elite), em menos de 30 segundos.
7. Meus erros: lista com filtros e busca.
8. Painel: acerto por matéria e tópico, erros por origem, pendências de cartão.
9. Exportação para o Anki em arquivo, sem duplicar ao reimportar: cartões de erro **e cartões das questões resolvidas** (D-09a).
10. ~~API do professor~~ → fase 2 (D-02). No MVP: importar o lote por arquivo e **"Copiar resultado do lote"** para colar no chat.
11. Backup e importação em JSON.

**Plano de corte (D-10):** se atrasar, o painel (E7) entra só com acerto por tópico e pendências; evolução semanal e gráfico de origem vão para o começo da fase 2.

**Fase 2: até o início de janeiro**

- AnkiConnect: enviar cartões direto e trazer de volta o desempenho das revisões (D-09d).
- Cartão de questão **interativo** no Anki (tocar na alternativa), desejo registrado do Tiago (D-09c).
- Modo simulado cronometrado (manhã de Analista e tarde de Técnico, 4h cada).
- API do professor e servidor MCP, juntos, para o professor usar o app como ferramenta, sem passar JSON (D-02).
- Cobertura do edital: tópicos estudados × tópicos do edital, por peso.
- Offline (fila de respostas), só se voltar a fazer falta (D-03).

**Fase 3: depois da prova**

- Aulas dentro do app (os PDFs por tópico).
- Estatísticas de tempo por questão.

**Fora de escopo**

- Outros usuários, turmas ou compartilhamento.
- Correção de redação dentro do app.
- Geração de questões por IA dentro do app.
- Caricatura e conjunto grande de frases motivacionais.

## 4. Requisitos funcionais (MVP)

Cada épico vira um grupo de cards; os critérios de aceite viram a spec de verificação de cada card.

### E1: Conta e sincronização

- Login com e-mail e senha, via Supabase Auth; cadastro público desligado; sessão persistente (D-04, ADR-0003).
- Os mesmos dados no PC, no Mac e no celular; o cabeçalho mostra "online" ou "sem conexão".
- ~~Sem internet, o app abre, mostra o que já foi baixado e guarda as respostas para enviar depois.~~ Sem offline no MVP (D-03, ADR-0002): sem conexão, o app avisa e bloqueia gravações.
- **Aceite:** responder uma questão no celular e ver a tentativa no PC em até 10 s.

### E2: Concursos, matérias e tópicos

- Concurso: nome, banca, cargo, data da prova (ex.: UFMS 319, FAPEC, 17/01/2027).
- Matéria e tópico em árvore; um tópico pode valer para mais de um concurso (Português cai nas duas provas da UFMS).
- Peso de cada **área** do edital em cada concurso (nº de questões e pontos); cada matéria pertence a uma área (Redes → Conhecimentos Específicos). Na UFMS: Específicos 20 questões/40 pontos, Legislação 10/20, Raciocínio Lógico 10/20, Português 15/15, Inglês 5/5; zerar qualquer área elimina. (Pesos do 506 assumidos iguais aos do 319; confirmar.)
- Importar o edital em JSON; criar e renomear matérias e tópicos sem duplicar (comparação sem acento e sem maiúsculas).
- **Aceite:** importar o mesmo edital duas vezes não cria tópicos repetidos.

### E3: Banco de questões

- Questão: enunciado (Markdown), 2 a 5 alternativas, gabarito, explicação, regra curta (vira o verso do cartão), fonte (professor, prova FAPEC 2024, Esquadrão...), banca, ano, tópico, tags.
- Tipo: múltipla escolha ou certo/errado (alternativas fixas "Certo"/"Errado", atalhos C e E; D-05).
- Id estável vindo de fora (ex.: `redes1-q07`); importar de novo atualiza, não duplica.
- **Aceite:** importar o lote de 20 questões de Redes I e ver todas no tópico certo.

### E4: Resolver questões

- Listas: por aula/lote, por tópico, "só as que errei", "só as inéditas".
- Fluxo de uma questão: escolher alternativa → marcar confiança (certeza, dúvida, chute) → Corrigir → ver gabarito, explicação e regra.
- Toda tentativa fica salva (histórico), inclusive refazer.
- Atalhos de teclado no PC: A a E escolhe, 1 a 3 confiança, Enter corrige, seta para a direita vai para a próxima.
- **Aceite:** resolver 20 questões só pelo teclado; resultado do lote ao final (acertos, erros, chutes certos).

### E5: Registro de erro

- Errar, ou acertar com dúvida ou chute, abre o registro já preenchido: matéria, tópico, questão, resposta dada, gabarito. O registro aparece logo abaixo da explicação, sem janela à parte.
- Campos do usuário: origem do erro (obrigatória nos três casos, D-06; 4 opções da referência, escolhidas com uma tecla ou um toque), "o que entendi errado" (opcional), regra certa (pré-preenchida com a regra da questão) e "como evitar" (opcional).
- Seguir para a próxima questão sem escolher a origem **não trava**: o registro fica "Não classificado" e aparece como pendência no painel e em Meus erros (D-06b).
- Status inicial: errou → Ativo; acertou no chute → Ativo; acertou com dúvida → Atenção (D-06).
- Errar de novo uma questão que já tem registro **reabre o mesmo registro** (volta para Ativo, entra no histórico); não cria outro nem duplica o cartão (D-08).
- Status: Ativo (alta), Atenção (média), Superado. Superado automático após 2 acertos com certeza em 2 questões diferentes (entre si e da questão do erro) do mesmo tópico, depois do erro (D-07); o usuário pode mudar à mão.
- Marcar superado nunca apaga o registro.
- Registro rápido de questão externa: matéria, tópico, fonte, frente do cartão, regra certa, origem.
- **Aceite:** registrar um erro de prova da FAPEC em menos de 30 s no celular.

### E6: Meus erros e revisão

- Lista agrupada por matéria → tópico, com filtros combináveis: concurso, matéria, tópico, status, origem, confiança, fonte, período; busca no texto.
- Trocar status e origem direto na lista.
- Revisar: mostra a frente; a regra fica oculta até "Revelar".
- **Aceite:** filtros combinados e busca devolvem o mesmo resultado no PC e no celular.

### E7: Painel

- Contagem regressiva para a prova.
- Acerto por matéria e tópico (com nº de questões), destacando os tópicos abaixo de 60%.
- Erros por origem, com a origem mais frequente.
- Evolução semanal: questões feitas, acerto, erros superados.
- Pendências: cartões ainda não exportados.
- **Aceite:** os números do painel batem com uma consulta direta no banco.

### E8: Anki (fase 1) e backup

- Ver a seção 7, Integração com o Anki.
- Backup JSON de tudo; a importação valida o arquivo e mostra o que entra antes de gravar.

## 5. Modelo de dados

Postgres no Supabase, todas as tabelas com `user_id` e RLS (cada linha só é vista pelo dono). Ids externos (`ext_id`) permitem reimportar sem duplicar.

> **Atualizado em 28/11/2026:** o modelo implementado está em `supabase/migrations/` e as diferenças em relação à tabela abaixo estão no ADR-0004: entraram `concurso_areas` (peso por área), `lotes` e `concursos.slug`; `cartoes` ganhou `tipo` (erro | questão) e não guarda conteúdo; `api_chaves` e `anki_revisoes` só na fase 2.

| Tabela | Campos principais | Observações |
| --- | --- | --- |
| `concursos` | id, nome, banca, cargo, data_prova | UFMS 319 (foco principal) e UFMS 506 |
| `materias` | id, nome, nome_normalizado | Única por usuário (sem acento e caixa) |
| `topicos` | id, materia_id, parent_id, nome, ext_id | Árvore: Redes → Modelo OSI → Domínios |
| `concurso_materia` | concurso_id, materia_id, n_questoes, pontos | Peso no edital |
| `concurso_topico` | concurso_id, topico_id | Liga tópico ao edital |
| `questoes` | id, ext_id, topico_id, tipo, enunciado_md, alternativas (jsonb), gabarito, explicacao_md, regra, fonte, banca, ano, tags[], lote | `tipo`: multipla \| certo_errado; `lote` = aula/lista (ex.: `redes1-aula1`) |
| `tentativas` | id, questao_id, resposta, acertou, confianca, tempo_s, simulado_id, created_at | Uma linha por resposta; nunca editada |
| `erros` | id, questao_id (nulo se externa), topico_id, tentativa_id, origem, status, entendi_errado, regra, como_evitar, frente_cartao, fonte_externa, created_at, updated_at | `origem`: desconhecimento \| confusao \| esquecimento \| interpretacao \| nao_classificado; `status`: ativo \| atencao \| superado |
| `erros_historico` | erro_id, campo, de, para, created_at | Trilha de mudanças de status e origem |
| `cartoes` | id, erro_id, guid_anki, frente, verso, tags[], exportado_em, anki_note_id | `guid_anki` estável = reimportar atualiza |
| `anki_revisoes` (fase 2) | cartao_id, data, ease, intervalo | Vem do AnkiConnect |
| `api_chaves` | id, nome, hash, escopos, ultimo_uso | Chave do professor |

Regras derivadas (views ou funções SQL): acerto por tópico, erros por origem, regra de "superado automático".

## 6. Arquitetura e stack

Um SPA em React instalado como PWA, com o Supabase fazendo login, banco e API. Nada de servidor próprio para manter, e tudo cabe no plano gratuito.

**Componentes e fluxos**

- **App (PWA):** React + TypeScript + Vite, Tailwind, instalável, cache offline em IndexedDB. Roda no PC, no Mac e no celular. Fala só com o Supabase (dados e login, nos dois sentidos).
- **Supabase:** Auth, Postgres com RLS, Edge Functions (a API do professor). Plano gratuito.
- **Professor (Claude):** publica lotes de questões e lê estatísticas pela API (fase 1) ou por um conector MCP (fase 2).
- **Anki no PC:** recebe os cartões do app. Fase 1: importa o arquivo exportado. Fase 2: recebe direto pelo AnkiConnect (localhost:8765).
- **AnkiWeb:** sincroniza o Anki do PC com o celular (AnkiDroid ou AnkiMobile).

| Camada | Escolha | Observação |
| --- | --- | --- |
| Front-end | React + TypeScript + Vite, Tailwind | Stack do Tiago |
| Dados no cliente | TanStack Query + cache persistido em IndexedDB; fila de envio para tentativas offline | Offline-first só para responder e registrar erro |
| Validação | Zod, mesmos schemas no app e na API | O JSON de importação usa o mesmo schema |
| Gráficos | Recharts | Painel |
| PWA | vite-plugin-pwa | Instalável no Windows, macOS e celular |
| Back-end | Supabase: Auth, Postgres com RLS, Edge Functions | Migrations versionadas no repositório |
| Hospedagem | Vercel ou Netlify (grátis) | Deploy a cada push na main |
| Testes | Vitest + Testing Library; Playwright para os fluxos E4 e E5; Supabase local | Cada card com spec verificável |
| Repositório | `/app`, `/supabase` (migrations, functions), `/docs` (PRD, specs, plan.md) | Trunk-based, CI no GitHub Actions |

## 7. Integração com o Anki

O app decide **o que** vira cartão; o Anki decide **quando** revisar. Na fase 1 a ponte é um arquivo; na fase 2, o AnkiConnect, que também traz o desempenho de volta.

**Cartão**

- Cartão de erro: nasce de todo erro e de todo acerto com dúvida ou chute.
- Cartão de questão (D-09a, D-09b): toda questão vira nota no Anki **depois da primeira resposta no app**, inclusive as acertadas. No MVP é simples: enunciado e alternativas na frente; gabarito, explicação e regra no verso (D-09c).
- Tipos de nota próprios (ADR-0007): "Caderno: Erro" com os campos Frente, Verso (regra certa), Explicação, Como evitar, Fonte, Link (abre o erro no app); e "Caderno: Questão" com Enunciado, Alternativas, Gabarito, Explicação, Regra, Fonte, Link. Instalados uma única vez por um `.apkg` modelo.
- Baralho `Concursos::<Matéria>::<Tópico>`; tags `concurso::ufms-319`, `origem::confusao`, `fonte::fapec-2024`.
- GUID estável por cartão: reimportar **atualiza** a nota, nunca duplica.

**Fase 1: arquivo (MVP)**

1. Botão "Exportar para o Anki": só os novos ou alterados desde a última exportação, ou todos.
2. Formato: **texto separado por tab com coluna de GUID** (decidido no spike, ADR-0007), com os cabeçalhos `#separator:tab`, `#html:true`, `#notetype column`, `#deck column`, `#guid column`, `#tags column`. O `.apkg` gerado no navegador foi descartado.
3. Marca `exportado_em` em cada cartão depois que o arquivo é gerado.
4. **Aceite:** exportar, importar no Anki, editar a regra no app, exportar de novo e ver a nota atualizada, sem duplicata.

**Fase 2: AnkiConnect**

- Com o Anki aberto no PC e o complemento AnkiConnect instalado, o app envia e atualiza notas direto (`addNotes`, `updateNoteFields`, `findNotes`).
- Traz de volta, por cartão: lapsos, intervalo e última revisão (`cardsInfo`).
- Regras: 2 lapsos em 14 dias → erro volta para Ativo; intervalo de 21 dias ou mais conta como evidência para Superado.
- Risco: o navegador pode bloquear um site https chamando `http://127.0.0.1:8765` (CORS e acesso à rede local). Plano B: um script local pequeno (Node) que faz a ponte entre o Supabase e o AnkiConnect, rodado pelo Tiago ou agendado.
- **Aceite:** um erro criado no celular aparece no Anki do PC ao abrir o app no PC, sem baixar arquivo.

## 8. Integração com o professor

O professor entrega questões como um lote JSON validado pelo mesmo schema do app. No MVP o lote chega **só por arquivo** importado na tela de importação, e o resultado volta pelo botão "Copiar resultado do lote" (D-02, ADR-0005). Na fase 2, a API com chave e um conector MCP remoto dão ao Claude ferramentas diretas, sem arquivo.

> Formato definitivo: `docs/schemas/caderno.lote.v1.schema.json` (gerado do Zod), exemplo em `docs/exemplos/lote-exemplo.json` e instruções para o professor em `docs/exemplos/INSTRUCOES-PROFESSOR.md`. Mudanças em relação ao resumo abaixo: `banca_estilo` virou `banca`, entrou `ano`, `gabarito` é índice base 0 e certo/errado não manda alternativas (ADR-0006).

O chat do Claude não consegue chamar qualquer site pelo terminal (a rede passa por uma lista de permissões). Por isso o arquivo é o caminho garantido no MVP e o conector MCP é o caminho automático.

**Formato do lote (resumo)**

```json
{
  "schema": "caderno.lote.v1",
  "lote": { "id": "redes1-aula1", "titulo": "Redes I: OSI e TCP/IP", "data": "2026-11-16" },
  "topicos": [
    { "ext_id": "redes.osi", "materia": "Redes de Computadores", "nome": "Modelo OSI", "concursos": ["ufms-319", "ufms-506"] }
  ],
  "questoes": [
    {
      "ext_id": "redes1-q07",
      "topico": "redes.osi",
      "tipo": "multipla",
      "enunciado_md": "Uma rede usa um único hub de 8 portas...",
      "alternativas": ["8 domínios de colisão e 1 de broadcast", "1 domínio de colisão e 1 de broadcast", "..."],
      "gabarito": 1,
      "explicacao_md": "O hub repete o sinal para todas as portas...",
      "regra": "Hub: 1 colisão, 1 broadcast. Switch: N colisão, 1 broadcast.",
      "fonte": "professor", "banca_estilo": "FAPEC", "tags": ["dominios"]
    }
  ]
}
```

**API (fase 2; Edge Function, `Authorization: Bearer <chave>`)**

| Método e rota | Faz | Observação |
| --- | --- | --- |
| `POST /v1/lotes` | Cria ou atualiza tópicos e questões pelo `ext_id` | Idempotente; responde o que entrou, o que mudou e o que foi rejeitado |
| `GET /v1/estatisticas` | Acerto por tópico, erros por origem, tendência semanal | Filtros: concurso, período |
| `GET /v1/erros` | Erros ativos com regra e origem | Para o professor planejar a aula |
| `GET /v1/lotes/{id}/resultado` | Respostas do lote: escolha, acerto, confiança | Substitui mandar as respostas pelo chat |

- Chaves criadas e revogadas em Configurações; guardadas só como hash; escopo `professor` (não apaga nada).
- Gabarito e explicação ficam ocultos no app até o Tiago responder.

**Fase 2: conector MCP.** As mesmas quatro operações expostas como ferramentas MCP (`publicar_lote`, `ler_estatisticas`, `listar_erros`, `resultado_do_lote`), em uma Edge Function com transporte HTTP, adicionada como conector personalizado no Claude.

## 9. Requisitos não funcionais e métricas

**Não funcionais**

| Tema | Requisito |
| --- | --- |
| Velocidade | Abrir a próxima questão em menos de 200 ms; primeira carga em menos de 2 s em 4G |
| Offline | ~~Responder questões e registrar erros sem internet~~ Fora do MVP (D-03): o app abre rápido (cache do casco) e avisa quando está sem conexão |
| Celular | Tudo usável com uma mão a partir de 360 px de largura; alvos de toque de 44 px |
| Acessibilidade | Navegação completa por teclado; contraste AA; alvos grandes (o Tiago tem dificuldade de pinçamento na mão direita) |
| Segurança | RLS em todas as tabelas; chaves de API só como hash; nenhum segredo no front-end |
| Dados | Nada é apagado ao marcar superado; exclusão pede confirmação; backup JSON completo |
| Idioma e formato | Português do Brasil; datas DD/MM/AAAA; fuso America/Campo_Grande |
| Custo | R$ 0 por mês (planos gratuitos) |
| Tema | Claro e escuro |

**Métricas de sucesso (medidas no próprio app)**

| Métrica | Meta |
| --- | --- |
| Questões resolvidas no app por semana | 150 ou mais depois do MVP |
| Tempo para registrar um erro externo | menos de 30 s |
| Erros com origem classificada | 95% ou mais |
| Cartões pendentes de exportação no domingo | zero |
| Acerto nos tópicos que estavam abaixo de 60% | subir 15 pontos em 4 semanas |

## 10. Roadmap, decisões em aberto e instruções

O app é construído pelo agente de desenvolvimento enquanto o Tiago mantém as 15h30 de estudo por semana. Estudar é a prioridade: o app não pode tirar horas de estudo.

| Fase | Quando (proposta) | Conteúdo | Marco |
| --- | --- | --- | --- |
| Fundação | até ~06/12 | Grilling e specs; repo, Supabase, login, schema; importar e resolver questões | - |
| MVP | até ~14/12 | Erros e painel; exportar para o Anki; API do professor | **MVP em uso:** lote de Redes I resolvido no app e erros no Anki |
| Fase 2 | até ~05/01 | AnkiConnect; simulado; conector MCP; cobertura do edital | - |
| Prova | 17/01/2027 | - | **Prova da UFMS** |
| Fase 3 | a partir de fevereiro | Aulas no app; tempo por questão | - |

**Decisões em aberto (para o grilling)**: todas fechadas em 28/11/2026, ver seção 11.

- [x] Data do MVP: 14/12 é viável com o tempo disponível? → Sim (D-10).
- [x] Superado automático: 2 acertos com certeza bastam, ou exigir também o cartão maduro no Anki (fase 2)? → 2 acertos; cartão maduro conta como uma evidência na fase 2 (D-07).
- [x] Responder questões pelo próprio Anki? → Questões vão para o Anki depois da 1ª resposta no app; resposta não volta no MVP (D-09).
- [x] Certo/errado entra no MVP? → Sim (D-05).
- [x] Login? → E-mail e senha (D-04).
- [x] Hospedagem? → Vercel (D-11).
- [x] Repositório? → Público (D-12).
- [x] Tempo do Tiago no projeto? → O necessário; revisão ao fim de cada épico (D-01, D-14).

**Instruções para o agente de desenvolvimento**

1. ~~Ler este PRD inteiro e fazer o grilling com o Tiago, uma pergunta por vez, até fechar as decisões em aberto. Registrar as respostas neste PRD.~~ Feito em 28/11/2026 (seção 11). Para o agente de implementação: comece por `docs/HANDOFF.md` e `CLAUDE.md`.
2. Quebrar os épicos E1 a E8 em cards pequenos (meio dia a um dia cada), na ordem: E1, E2, E3, E4, E5, E8, E6, E7.
3. Para cada card: análise e perguntas de refino, depois `plan.md` e uma spec (SDD) com os critérios de aceite deste PRD transformados em testes.
4. Trunk-based: commits pequenos na main, CI verde, deploy automático. Nada de branch longa.
5. Fazer primeiro o spike do formato do Anki (texto com GUID × `.apkg`), porque ele muda o modelo de `cartoes`.
6. Usar o lote de Redes I (20 questões, que o professor entrega no formato `caderno.lote.v1`) como dado de teste real.
7. Ao fechar cada épico, mostrar ao Tiago no celular e no PC antes de seguir.

## 11. Decisões

Fechadas no grilling de **28/11/2026** entre o Tiago e o tech lead (Claude). As escolhas de arquitetura estão detalhadas em `docs/adr/`.

| # | Decisão | Detalhe | Onde |
| --- | --- | --- | --- |
| D-01 | Tempo do Tiago | O necessário. O agente pergunta só o que não consegue decidir sozinho | HANDOFF |
| D-02 | API do professor vai para a fase 2, junto com o MCP | MVP: importar o lote por arquivo + botão "Copiar resultado do lote" (texto/JSON para colar no chat) | ADR-0005 |
| D-03 | MVP **sem offline** | O Tiago sempre tem 5G ou Wi-Fi. PWA continua instalável; sem fila de envio; aviso de "sem conexão" | ADR-0002 |
| D-04 | Login só por e-mail e senha | Sem cadastro público, sessão persistente; Google e link mágico ficam de fora | ADR-0003 |
| D-05 | Certo/errado entra no MVP | Alternativas fixas `["Certo","Errado"]`, gabarito por índice, atalhos C e E | ADR-0006 |
| D-06 | Origem obrigatória em erro, acerto no chute e acerto com dúvida | Status inicial: erro e chute certo → Ativo; acerto com dúvida → Atenção | ADR-0004 |
| D-06b | "Obrigatória" não trava o fluxo | Seguir sem origem salva como "Não classificado" e vira pendência no painel e em Meus erros | E5 |
| D-07 | Superado automático | 2 acertos com certeza, em 2 questões diferentes (entre si e da questão do erro) do mesmo tópico, depois do erro. Fase 2: cartão maduro no Anki (intervalo ≥ 21 dias) conta como **uma** das evidências. Ajuste manual continua | ADR-0004 |
| D-08 | Errar de novo a mesma questão reabre o registro existente | Volta para Ativo, entra no histórico; um cartão só no Anki | ADR-0004 |
| D-09a | Questões também vão para o Anki | Nota "Caderno: Questão", além dos cartões de erro | ADR-0007 |
| D-09b | Quando a questão vai para o Anki | Só depois da primeira resposta no app (o app registra confiança e erro no primeiro contato) | ADR-0007 |
| D-09c | Cartão de questão simples no MVP | **Desejo registrado: cartão interativo depois** (tocar na alternativa) | ADR-0007 |
| D-09d | Desempenho do Anki volta só na fase 2 | Pelo AnkiConnect, em tabela própria, sem misturar com as tentativas do app | ADR-0007 |
| D-10 | MVP em **14/12/2026** | Ordem E1 → E2 → E3 → E4 → E5 → E8 → E6 → E7; primeiro corte: painel reduzido | Seção 3 |
| D-11 | Hospedagem na Vercel | Plano Hobby, deploy a cada push na main | ADR-0008 |
| D-12 | Repositório público | `AmarilhaTiago/caderno-questoes`; sem segredos e sem questões reais de prova | ADR-0008 |
| D-13 | Edital: seed com áreas e pesos; tópicos via importação | O Tiago passa o edital ao professor, que gera o JSON `caderno.edital.v1`. Pesos do 506 assumidos iguais aos do 319 (**pendente de confirmação**) | ADR-0006 |
| D-14 | Autonomia do agente | Commit e push direto na main ao fim de cada card, com tudo verde; o Tiago revisa no celular e no PC ao fim de cada épico, e o agente espera o ok antes do próximo épico | CLAUDE.md |
| D-15 | Supabase na região São Paulo, plano gratuito | Criado pelo Tiago antes de fechar o E1 | HANDOFF |
| D-16 | Aparelho do Tiago | Galaxy S23 (Android, Chrome): PWA instala direto; Anki no celular é o AnkiDroid | ADR-0009 |

**Decisões técnicas do tech lead** (não vetadas pelo Tiago): npm; Supabase CLI via `npx`; TanStack Query com recarga ao focar + Realtime em `tentativas`; ids UUID; `slug` em concursos; gabarito oculto só na interface; nomes do domínio em português sem acento; semana de segunda a domingo no fuso America/Campo_Grande; tema claro/escuro seguindo o sistema; frase motivacional fora do MVP; `react-markdown` sem HTML bruto; E2E com Playwright no CI. Detalhes em ADR-0004, ADR-0006 e ADR-0009.
