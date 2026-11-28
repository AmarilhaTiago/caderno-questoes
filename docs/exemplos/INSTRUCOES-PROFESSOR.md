# Instruções para o professor (Claude) gerar arquivos do Caderno

Cole este texto no chat do professor quando pedir um lote de questões ou o edital em JSON. O Tiago importa o arquivo na tela de importação do app.

## Lote de questões (`caderno.lote.v1`)

Gere **um único JSON** válido, sem comentários, neste formato (exemplo completo em `lote-exemplo.json`; schema em `docs/schemas/caderno.lote.v1.schema.json`):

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
      "alternativas": ["8 domínios de colisão e 1 de broadcast", "1 domínio de colisão e 1 de broadcast"],
      "gabarito": 1,
      "explicacao_md": "O hub repete o sinal para todas as portas...",
      "regra": "Hub: 1 colisão, 1 broadcast. Switch: N colisão, 1 broadcast.",
      "fonte": "professor",
      "banca": "FAPEC",
      "tags": ["dominios"]
    }
  ]
}
```

Regras:

- **Ids** (`lote.id`, `ext_id`, `topico`, `parent`): só minúsculas, números, ponto ou hífen. Use sempre o mesmo id para a mesma questão: reenviar com o mesmo id **atualiza**, não duplica.
- **`gabarito`** é o **índice** da alternativa correta, **começando em 0** (A = 0, B = 1, C = 2...).
- **`tipo`**: `multipla` (2 a 5 alternativas) ou `certo_errado` (não mande `alternativas`; `gabarito` 0 = Certo, 1 = Errado).
- **`regra`**: uma frase curta e autossuficiente. Ela vira o verso do cartão do Anki.
- **`topico`**: o `ext_id` de um tópico deste lote (em `topicos`) ou de um tópico que o app já tem. Subtópico: informe `parent` com o `ext_id` do pai.
- **`concursos`**: `ufms-319` (Técnico de TI) e/ou `ufms-506` (Analista de TI, Desenvolvimento de Software).
- Markdown é permitido em `enunciado_md`, `explicacao_md` e nas alternativas. Nada de HTML.
- Campos fora do formato são **rejeitados** (o app aponta o campo errado).

## Edital (`caderno.edital.v1`)

Usado uma vez para cadastrar concursos, áreas com peso, matérias e tópicos do conteúdo programático. Exemplo base em `edital-ufms.json` (concursos, áreas e matérias, sem tópicos); schema em `docs/schemas/caderno.edital.v1.schema.json`.

```json
{
  "schema": "caderno.edital.v1",
  "concursos": [
    {
      "slug": "ufms-319", "nome": "UFMS 2026: Técnico de Tecnologia da Informação", "banca": "FAPEC",
      "cargo": "Técnico de Tecnologia da Informação (319)", "data_prova": "2027-01-17",
      "areas": [{ "nome": "Conhecimentos Específicos", "n_questoes": 20, "pontos": 40 }]
    }
  ],
  "materias": [
    { "nome": "Redes de Computadores", "areas": [{ "concurso": "ufms-319", "area": "Conhecimentos Específicos" }] }
  ],
  "topicos": [
    { "ext_id": "redes.osi", "materia": "Redes de Computadores", "nome": "Modelo OSI", "concursos": ["ufms-319"] }
  ]
}
```

- Cada matéria de Conhecimentos Específicos (Redes, Banco de Dados, Engenharia de Software...) é uma matéria própria ligada à área "Conhecimentos Específicos" de cada concurso.
- Os tópicos seguem o conteúdo programático do edital, em árvore (`parent`), com `ext_id` no padrão `materia.assunto` (ex.: `redes.osi`, `bd.normalizacao`).
- Importar o mesmo edital de novo não duplica nada (nomes comparados sem acento e sem caixa; tópicos pelo `ext_id`).
