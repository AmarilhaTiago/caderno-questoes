# PRD: Caderno de Questões e Erros

Versão de 28/11/2026 · Autor: Tiago Amarilha Rodrigues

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

O MVP precisa estar em uso cedo o bastante para render nas semanas antes da prova de 17/01. **Meta proposta: por volta de 14/12/2026, a confirmar no grilling.** Tudo que não ajuda a resolver questões e revisar erros fica para depois.

**Fase 1: MVP**

1. Login e sincronização entre aparelhos.
2. Concursos, matérias e tópicos (com importação do edital em JSON).
3. Banco de questões e importação de questões em JSON.
4. Resolver questões: escolher alternativa, marcar confiança, corrigir, ver explicação.
5. Registro de erro automático, com origem, correção, "como evitar" e cartão (frente/verso).
6. Registro rápido de erro de questão externa (prova antiga da FAPEC, Esquadrão Elite), em menos de 30 segundos.
7. Meus erros: lista com filtros e busca.
8. Painel: acerto por matéria e tópico, erros por origem, pendências de cartão.
9. Exportação para o Anki em arquivo, sem duplicar ao reimportar.
10. API do professor: publicar questões e ler estatísticas com chave de acesso.
11. Backup e importação em JSON.

**Fase 2: até o início de janeiro**

- AnkiConnect: enviar cartões direto e trazer de volta o desempenho das revisões.
- Modo simulado cronometrado (manhã de Analista e tarde de Técnico, 4h cada).
- Servidor MCP para o professor usar o app como ferramenta, sem passar JSON.
- Cobertura do edital: tópicos estudados × tópicos do edital, por peso.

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

- Login com e-mail (link mágico) ou Google, via Supabase Auth.
- Os mesmos dados no PC, no Mac e no celular; o cabeçalho mostra "sincronizado", "sincronizando" ou "offline".
- Sem internet, o app abre, mostra o que já foi baixado e guarda as respostas para enviar depois.
- **Aceite:** responder uma questão no celular e ver a tentativa no PC em até 10 s; responder offline e ver sincronizar ao voltar a conexão.

### E2: Concursos, matérias e tópicos

- Concurso: nome, banca, cargo, data da prova (ex.: UFMS 319, FAPEC, 17/01/2027).
- Matéria e tópico em árvore; um tópico pode valer para mais de um concurso (Português cai nas duas provas da UFMS).
- Peso da matéria em cada concurso (nº de questões e pontos). Na UFMS: Específicos 20 questões/40 pontos, Legislação 10/20, Raciocínio Lógico 10/20, Português 15/15, Inglês 5/5; zerar qualquer área elimina.
- Importar o edital em JSON; criar e renomear matérias e tópicos sem duplicar (comparação sem acento e sem maiúsculas).
- **Aceite:** importar o mesmo edital duas vezes não cria tópicos repetidos.

### E3: Banco de questões

- Questão: enunciado (Markdown), 2 a 5 alternativas, gabarito, explicação, regra curta (vira o verso do cartão), fonte (professor, prova FAPEC 2024, Esquadrão...), banca, ano, tópico, tags.
- Tipo: múltipla escolha ou certo/errado.
- Id estável vindo de fora (ex.: `redes1-q07`); importar de novo atualiza, não duplica.
- **Aceite:** importar o lote de 20 questões de Redes I e ver todas no tópico certo.

### E4: Resolver questões

- Listas: por aula/lote, por tópico, "só as que errei", "só as inéditas".
- Fluxo de uma questão: escolher alternativa → marcar confiança (certeza, dúvida, chute) → Corrigir → ver gabarito, explicação e regra.
- Toda tentativa fica salva (histórico), inclusive refazer.
- Atalhos de teclado no PC: A a E escolhe, 1 a 3 confiança, Enter corrige, seta para a direita vai para a próxima.
- **Aceite:** resolver 20 questões só pelo teclado; resultado do lote ao final (acertos, erros, chutes certos).

### E5: Registro de erro

- Errar, ou acertar com dúvida ou chute, abre o registro já preenchido: matéria, tópico, questão, resposta dada, gabarito.
- Campos do usuário: origem do erro (obrigatória nos erros; 4 opções da referência), "o que entendi errado" (opcional), regra certa (pré-preenchida com a regra da questão) e "como evitar" (opcional).
- Status: Ativo (alta), Atenção (média), Superado. Superado automático após 2 acertos com certeza em questões diferentes do mesmo tópico, depois do erro; o usuário pode mudar à mão.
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

- Nasce de todo erro e de todo acerto com dúvida ou chute.
- Tipo de nota próprio "Concurso" com os campos: Frente, Verso (regra certa), Explicação, Como evitar, Fonte, Link (abre o erro no app).
- Baralho `Concursos::<Matéria>::<Tópico>`; tags `concurso::ufms-319`, `origem::confusao`, `fonte::fapec-2024`.
- GUID estável por cartão: reimportar **atualiza** a nota, nunca duplica.

**Fase 1: arquivo (MVP)**

1. Botão "Exportar para o Anki": só os novos ou alterados desde a última exportação, ou todos.
2. Formato: começar por texto separado por tab com os cabeçalhos do Anki (`#separator:tab`, `#html:true`, `#guid column`, `#notetype`, `#deck column`, `#tags column`). Se a formatação ou o tipo de nota exigirem, gerar `.apkg` no navegador. Decidir em um spike de 1 dia.
3. Marca `exportado_em` em cada cartão depois que o arquivo é gerado.
4. **Aceite:** exportar, importar no Anki, editar a regra no app, exportar de novo e ver a nota atualizada, sem duplicata.

**Fase 2: AnkiConnect**

- Com o Anki aberto no PC e o complemento AnkiConnect instalado, o app envia e atualiza notas direto (`addNotes`, `updateNoteFields`, `findNotes`).
- Traz de volta, por cartão: lapsos, intervalo e última revisão (`cardsInfo`).
- Regras: 2 lapsos em 14 dias → erro volta para Ativo; intervalo de 21 dias ou mais conta como evidência para Superado.
- Risco: o navegador pode bloquear um site https chamando `http://127.0.0.1:8765` (CORS e acesso à rede local). Plano B: um script local pequeno (Node) que faz a ponte entre o Supabase e o AnkiConnect, rodado pelo Tiago ou agendado.
- **Aceite:** um erro criado no celular aparece no Anki do PC ao abrir o app no PC, sem baixar arquivo.

## 8. Integração com o professor

O professor entrega questões como um lote JSON validado pelo mesmo schema do app. No MVP o lote chega por arquivo importado na tela de importação ou por uma API com chave. Na fase 2, um conector MCP remoto dá ao Claude ferramentas diretas, sem arquivo.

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

**API (Edge Function, `Authorization: Bearer <chave>`)**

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
| Offline | Responder questões e registrar erros sem internet; sincroniza ao voltar |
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

**Decisões em aberto (para o grilling)**

- [ ] Data do MVP: 14/12 é viável com o tempo disponível?
- [ ] Superado automático: 2 acertos com certeza bastam, ou exigir também o cartão maduro no Anki (fase 2)?
- [ ] Responder questões pelo próprio Anki: vale um tipo de nota com alternativas e trazer a resposta de volta, ou o Anki fica só com os cartões de erro?
- [ ] Certo/errado entra no MVP ou só múltipla escolha (a FAPEC usa múltipla escolha)?
- [ ] Login: só Google, só link mágico, ou os dois?
- [ ] Hospedagem: Vercel ou Netlify?
- [ ] Repositório público (portfólio) ou privado?
- [ ] Tempo do Tiago no projeto: quantas horas por semana para revisar sem tirar das 15h30 de estudo?

**Instruções para o agente de desenvolvimento**

1. Ler este PRD inteiro e fazer o grilling com o Tiago, uma pergunta por vez, até fechar as decisões em aberto. Registrar as respostas neste PRD.
2. Quebrar os épicos E1 a E8 em cards pequenos (meio dia a um dia cada), na ordem: E1, E2, E3, E4, E5, E8, E6, E7.
3. Para cada card: análise e perguntas de refino, depois `plan.md` e uma spec (SDD) com os critérios de aceite deste PRD transformados em testes.
4. Trunk-based: commits pequenos na main, CI verde, deploy automático. Nada de branch longa.
5. Fazer primeiro o spike do formato do Anki (texto com GUID × `.apkg`), porque ele muda o modelo de `cartoes`.
6. Usar o lote de Redes I (20 questões, que o professor entrega no formato `caderno.lote.v1`) como dado de teste real.
7. Ao fechar cada épico, mostrar ao Tiago no celular e no PC antes de seguir.
