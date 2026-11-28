# tools/anki: validação da exportação com o backend oficial do Anki

Scripts do spike do ADR-0007. Usam o pacote `anki` do PyPI, que é o mesmo motor (Rust) do Anki desktop, para importar arquivos de verdade sem abrir a interface.

## Preparar (uma vez)

```bash
python -m venv tools/anki/.venv
tools/anki/.venv/Scripts/python -m pip install -r tools/anki/requirements.txt   # Windows
# macOS/Linux: tools/anki/.venv/bin/python -m pip install -r tools/anki/requirements.txt
```

## Rodar

```bash
PYTHONUTF8=1 tools/anki/.venv/Scripts/python -I tools/anki/spike_tsv.py      # TSV com GUID: cria, atualiza, não duplica, preserva agendamento
PYTHONUTF8=1 tools/anki/.venv/Scripts/python -I tools/anki/spike_modelo.py   # .apkg modelo com os 2 tipos de nota
PYTHONUTF8=1 tools/anki/.venv/Scripts/python -I tools/anki/spike_escape.py   # aspas, tab e quebra de linha nos campos
```

Saída: `OK`/`FALHOU` por verificação e código de saída 1 se algo falhar. Os arquivos gerados ficam em `tools/anki/saida/` (ignorada pelo git).

## Uso no card E8

O card do exportador TSV deve:

1. gerar o TSV pelo código TypeScript do app (função pura, com testes no Vitest);
2. adaptar `spike_tsv.py` (ou criar `validar_export.py`) para importar **o arquivo gerado pelo app** e rodar as mesmas verificações: criar, editar, reimportar, sem duplicata.

O `.apkg` modelo definitivo (`app/public/anki/modelo-caderno.apkg`) é gerado por um script nesta pasta, a partir dos templates finais dos tipos de nota "Caderno: Erro" e "Caderno: Questão" (card do E8).
