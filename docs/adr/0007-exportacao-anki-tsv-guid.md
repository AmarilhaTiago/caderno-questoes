# ADR-0007: Exportação para o Anki: TSV com GUID + .apkg modelo

- Status: Aceito
- Data: 28/11/2026
- Spike: `tools/anki/` (rodado com o pacote `anki` 26.09.4, mesmo motor do Anki desktop)

## Contexto

O PRD pedia um spike entre (a) texto separado por tab com coluna de GUID e (b) `.apkg` gerado no navegador. O MVP exporta dois tipos de nota: cartões de erro e cartões de questão (D-09a). Reimportar precisa atualizar, nunca duplicar.

## O que o spike mostrou

| Verificação | Resultado |
| --- | --- |
| TSV com `#notetype column`, `#deck column`, `#guid column`, `#tags column` importa notas de **dois tipos de nota no mesmo arquivo** | OK |
| Baralho hierárquico (`Concursos::Matéria::Tópico`) criado pela coluna de deck | OK |
| GUID da nota = GUID enviado pelo app | OK |
| Reimportar com campo e tags alterados **atualiza** a nota, sem duplicar | OK |
| Reimportar **preserva o agendamento** do cartão já revisado | OK |
| Campos com aspas, tab, quebra de linha e HTML (com aspas duplas em volta e `""` dentro) | OK |
| TSV numa coleção **sem** os tipos de nota | Falha (nenhuma nota criada): os tipos de nota precisam existir antes |
| `.apkg` com os 2 tipos de nota instala os tipos; depois dele o TSV importa | OK, desde que o `.apkg` tenha **uma nota de cada tipo** (o pacote só leva tipos de nota usados) |
| Reimportar o `.apkg` com template alterado atualiza o template | **Não atualiza**, nem com `update_notetypes=ALWAYS` |

## Decisão

- **Formato de exportação: TSV (`.txt`) com coluna de GUID**, gerado no navegador por uma função TypeScript pura. Cabeçalho:

  ```text
  #separator:tab
  #html:true
  #notetype column:1
  #deck column:2
  #guid column:3
  #tags column:4
  ```

  Colunas seguintes = campos do tipo de nota, na ordem abaixo. Valor com tab, aspas ou quebra de linha vai entre aspas duplas, com `"` duplicada; quebras de linha viram `<br>`. Markdown é convertido para HTML na exportação.
- **Tipos de nota** (instalados uma vez pelo `.apkg` modelo):
  - `Caderno: Erro`: Frente, Verso (regra certa), Explicacao, ComoEvitar, Fonte, Link;
  - `Caderno: Questão`: Enunciado, Alternativas (HTML `<ol type="A">`), Gabarito (letra), Explicacao, Regra, Fonte, Link.
- **Instalação única:** `app/public/anki/modelo-caderno.apkg`, gerado por script em `tools/anki/` (card do E8), com duas notas "Leia-me" (uma por tipo) que o Tiago pode apagar. A tela de exportação explica o passo uma única vez.
- Baralho `Concursos::<Matéria>::<Tópico>`; tags `concurso::ufms-319`, `origem::confusao`, `fonte::fapec-2024`, `tipo::erro|questao`.
- **Cartão de questão simples** no MVP (escolher de cabeça e virar). O cartão **interativo** (tocar na alternativa) é desejo registrado do Tiago para depois (D-09c); como reimportar o `.apkg` não troca o template, a troca será feita pelo AnkiConnect (`updateModelTemplates`, fase 2) ou colando o template à mão no Anki.
- `.apkg` gerado no navegador: **descartado**. Exigiria sql.js (WASM de ~1 MB), bibliotecas pouco mantidas e o formato legado da coleção, sem ganho sobre o TSV.

## Consequências

- O modelo de `cartoes` não guarda conteúdo, só `guid_anki`, `tipo`, `alterado_em` e `exportado_em` (ADR-0004).
- O exportador é testado no Vitest (formato) e validado no backend real do Anki com `tools/anki` (importa, altera, reimporta, sem duplicata).
- Mudar nome ou ordem de campos de um tipo de nota quebra arquivos antigos; se for preciso, crie um tipo de nota novo (ex.: `Caderno: Questão v2`).
