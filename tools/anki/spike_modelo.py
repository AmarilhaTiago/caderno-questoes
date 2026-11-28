"""Spike 2: modelo .apkg com os tipos de nota (importado uma única vez pelo Tiago).

Verifica: o .apkg instala os 2 tipos de nota; depois dele o TSV importa; reimportar o modelo
não duplica tipos de nota nem mexe nas notas. O pacote só leva os tipos de nota usados por
alguma nota dele, por isso há uma nota "Leia-me" de cada tipo.
"""
import os
import sys
import tempfile
import time

from anki import import_export_pb2 as pb
from anki.collection import Collection, ImportAnkiPackageOptions, ImportAnkiPackageRequest

sys.path.insert(0, os.path.dirname(__file__))
from spike_tsv import criar_tipos, importar_tsv, OUT  # noqa: E402

U = pb.ImportAnkiPackageUpdateCondition
BASE = tempfile.mkdtemp(prefix="spike-modelo-")
falhas = 0


def ok(c, m):
    global falhas
    print(("  OK  " if c else "  FALHOU ") + m)
    falhas += 0 if c else 1


def exportar_modelo(col, apkg):
    did = col.decks.id("Caderno::Leia-me")
    if not col.find_notes('"deck:Caderno::Leia-me"'):
        for tipo, campo in (("Caderno: Erro", "Frente"), ("Caderno: Questão", "Enunciado")):
            n = col.new_note(col.models.by_name(tipo))
            n[campo] = f"Modelo do Caderno instalado ({tipo}). Pode apagar esta nota."
            col.add_note(n, did)
    col.export_anki_package(
        out_path=apkg,
        options=pb.ExportAnkiPackageOptions(with_scheduling=False, with_deck_configs=False, with_media=False, legacy=False),
        limit=pb.ExportLimit(deck_id=did),
    )


def importar_modelo(col, apkg):
    col.import_anki_package(ImportAnkiPackageRequest(
        package_path=apkg,
        options=ImportAnkiPackageOptions(update_notetypes=U.IMPORT_ANKI_PACKAGE_UPDATE_CONDITION_ALWAYS,
                                         update_notes=U.IMPORT_ANKI_PACKAGE_UPDATE_CONDITION_ALWAYS,
                                         merge_notetypes=True)))


# Coleção "fonte" do modelo: só tipos de nota + nota Leia-me (o que vai para o repo)
fonte = Collection(os.path.join(BASE, "fonte.anki2"))
criar_tipos(fonte)
apkg = os.path.join(OUT, "modelo-caderno.apkg")
exportar_modelo(fonte, apkg)

usuario = Collection(os.path.join(BASE, "usuario.anki2"))
importar_modelo(usuario, apkg)
ok(usuario.note_count() == 2, f"modelo traz só as 2 notas Leia-me (notas={usuario.note_count()})")
r = importar_tsv(usuario, os.path.join(OUT, "export-1.txt"))
ok(r["novas"] == 3, f"TSV cria 3 notas depois do modelo ({r})")

# Atualiza o template na fonte (futuro cartão interativo) e reexporta
time.sleep(1.1)
m = fonte.models.by_name("Caderno: Questão")
m["tmpls"][0]["qfmt"] = "{{Enunciado}}<br>{{Alternativas}}<script>/* interativo v2 */</script>"
fonte.models.update_dict(m)
for nid in fonte.find_notes('"deck:Caderno::Leia-me"'):
    n = fonte.get_note(nid); n.tags.append("v2"); fonte.update_note(n)
print("  mtime fonte:", fonte.models.by_name("Caderno: Questão")["mod"], "usuario:", usuario.models.by_name("Caderno: Questão")["mod"])
exportar_modelo(fonte, apkg)
importar_modelo(usuario, apkg)
tipos = [x.name for x in usuario.models.all_names_and_ids() if x.name.startswith("Caderno")]
qfmt = usuario.models.by_name("Caderno: Questão")["tmpls"][0]["qfmt"]
ok(len(tipos) == 2, f"tipo de nota não duplicou ({tipos})")
# LIMITAÇÃO CONHECIDA (ADR-0007): reimportar o .apkg NÃO atualiza o template de um tipo de nota
# que já existe, mesmo com update_notetypes=ALWAYS. Trocar o template (ex.: cartão interativo)
# será feito pelo AnkiConnect (updateModelTemplates, fase 2) ou colando à mão no Anki.
print("  INFO template atualizado ao reimportar o modelo: "
      + ("sim" if "interativo v2" in qfmt else "não (limitação conhecida)"))
ok(usuario.note_count() == 5, f"notas intactas (notas={usuario.note_count()})")
print(f"\nFalhas: {falhas}")
sys.exit(1 if falhas else 0)
