import os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
from anki.collection import Collection
from spike_tsv import criar_tipos, importar_tsv, OUT
col = Collection(os.path.join(tempfile.mkdtemp(), "c.anki2")); criar_tipos(col)
def q(v):  # regra de escape proposta: aspas duplas em volta e "" dentro, se houver tab, aspas ou quebra
    return '"' + v.replace('"', '""') + '"' if any(c in v for c in '\t"\n') else v
frente = 'Ele disse "oi"\tcom tab'
verso = 'linha 1\nlinha 2 <b>negrito</b> & <code>a &lt; b</code>'
cab = "#separator:tab\n#html:true\n#notetype column:1\n#deck column:2\n#guid column:3\n#tags column:4\n"
linha = "\t".join(["Caderno: Erro", "Concursos::Teste", "cq-esc-1", "t1", q(frente), q(verso), "", "", "", ""])
p = os.path.join(OUT, "export-escape.txt"); open(p, "w", encoding="utf-8").write(cab + linha + "\n")
print(importar_tsv(col, p))
n = col.get_note(col.find_notes("")[0])
print("Frente ok:", n["Frente"] == frente, repr(n["Frente"]))
print("Verso ok:", n["Verso"] == verso, repr(n["Verso"]))
