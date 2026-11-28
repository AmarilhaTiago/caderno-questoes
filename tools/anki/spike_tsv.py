"""Spike: exportação para o Anki via TSV com coluna de GUID.

Usa o backend oficial do Anki (pacote `anki`, mesmo motor do desktop) para:
1. criar os tipos de nota do Caderno (simulando a importação única do modelo);
2. importar um TSV misto (notas de erro + notas de questão) com coluna de GUID;
3. revisar um cartão, editar o TSV e reimportar;
4. verificar: sem duplicata, campo atualizado, tags atualizadas, agendamento preservado;
(O modelo .apkg com os tipos de nota é testado em spike_modelo.py.)
"""
import os
import shutil
import sys
import tempfile

from anki import import_export_pb2 as pb
from anki.collection import Collection

BASE = tempfile.mkdtemp(prefix="spike-anki-")
OUT = os.path.join(os.path.dirname(__file__), "saida")
os.makedirs(OUT, exist_ok=True)

ERRO_CAMPOS = ["Frente", "Verso", "Explicacao", "ComoEvitar", "Fonte", "Link"]
QUESTAO_CAMPOS = ["Enunciado", "Alternativas", "Gabarito", "Explicacao", "Regra", "Fonte", "Link"]


def criar_tipo(col, nome, campos, frente, verso, css=""):
    mm = col.models
    m = mm.new(nome)
    for c in campos:
        mm.add_field(m, mm.new_field(c))
    t = mm.new_template("Cartão 1")
    t["qfmt"] = frente
    t["afmt"] = verso
    mm.add_template(m, t)
    m["css"] = css
    mm.add(m)
    return mm.by_name(nome)


def criar_tipos(col, versao_template="v1"):
    criar_tipo(
        col, "Caderno: Erro", ERRO_CAMPOS,
        "{{Frente}}",
        "{{FrontSide}}<hr id=answer>{{Verso}}<br>{{Explicacao}}<br><i>{{ComoEvitar}}</i><br>{{Fonte}} {{Link}}"
        f"<!-- {versao_template} -->",
    )
    criar_tipo(
        col, "Caderno: Questão", QUESTAO_CAMPOS,
        "{{Enunciado}}<br>{{Alternativas}}",
        "{{FrontSide}}<hr id=answer><b>Gabarito: {{Gabarito}}</b><br>{{Explicacao}}<br>{{Regra}}<br>{{Fonte}} {{Link}}"
        f"<!-- {versao_template} -->",
    )


def tsv(linhas):
    cab = [
        "#separator:tab",
        "#html:true",
        "#notetype column:1",
        "#deck column:2",
        "#guid column:3",
        "#tags column:4",
    ]
    return "\n".join(cab + ["\t".join(l) for l in linhas]) + "\n"


def linhas_v1(regra_q07="Hub: 1 colisão, 1 broadcast."):
    return [
        ["Caderno: Erro", "Concursos::Redes de Computadores::Modelo OSI", "cq-erro-0001",
         "concurso::ufms-319 origem::confusao fonte::professor",
         "Hub de 8 portas: quantos domínios de colisão?", regra_q07,
         "O hub repete o sinal<br>para todas as portas.", "Lembrar: hub = camada 1", "professor",
         '<a href="https://exemplo.app/erros/1">abrir</a>'],
        ["Caderno: Erro", "Concursos::Língua Portuguesa::Crase", "cq-erro-0002",
         "concurso::ufms-319 concurso::ufms-506 origem::esquecimento",
         "Crase antes de palavra masculina?", "Não há crase antes de palavra masculina.",
         "", "", "fapec-2024", ""],
        ["Caderno: Questão", "Concursos::Redes de Computadores::Modelo OSI", "cq-q-redes1-q07",
         "concurso::ufms-319 tipo::questao",
         "Uma rede usa um único hub de 8 portas...",
         "<ol type=A><li>8 colisão, 1 broadcast</li><li>1 colisão, 1 broadcast</li></ol>",
         "B", "O hub repete...", "Hub: 1 colisão, 1 broadcast.", "professor", ""],
    ]


def importar_tsv(col, caminho):
    meta = col.get_csv_metadata(caminho, delimiter=None)
    meta.dupe_resolution = pb.CsvMetadata.DupeResolution.UPDATE
    req = pb.ImportCsvRequest(path=caminho, metadata=meta)
    res = col.import_csv(req)
    log = res.log
    return {
        "novas": len(log.new), "atualizadas": len(log.updated), "duplicadas": len(log.duplicate),
        "conflito": len(log.conflicting), "falha_tipo": len(log.missing_notetype),
        "campos_vazios": len(log.empty_first_field), "iguais": len(log.first_field_match),
    }


def ok(cond, msg):
    print(("  OK  " if cond else "  FALHOU ") + msg)
    if not cond:
        ok.falhas += 1


ok.falhas = 0


def main():
    print(f"Anki backend; pasta temporária {BASE}")
    col = Collection(os.path.join(BASE, "colecao.anki2"))
    criar_tipos(col)

    # 1ª exportação
    p1 = os.path.join(OUT, "export-1.txt")
    with open(p1, "w", encoding="utf-8") as f:
        f.write(tsv(linhas_v1()))
    r1 = importar_tsv(col, p1)
    print("Importação 1:", r1)
    ok(col.note_count() == 3, f"3 notas após a 1ª importação (tem {col.note_count()})")
    ok("Concursos::Redes de Computadores::Modelo OSI" in [d.name for d in col.decks.all_names_and_ids()], "baralho hierárquico criado pela coluna de deck")

    nid = col.find_notes('"guid:cq-erro-0001"') or [n for n in col.find_notes("") if col.get_note(n).guid == "cq-erro-0001"]
    nota = col.get_note(nid[0])
    ok(nota.guid == "cq-erro-0001", "GUID da nota = GUID enviado pelo app")
    ok(nota.note_type()["name"] == "Caderno: Erro", "tipo de nota vindo da coluna de notetype")
    q = [n for n in col.find_notes("") if col.get_note(n).guid == "cq-q-redes1-q07"]
    ok(len(q) == 1 and col.get_note(q[0]).note_type()["name"] == "Caderno: Questão", "nota de questão no mesmo arquivo, com outro tipo de nota")

    # Revisa o cartão da nota 1 (simula estudo no Anki)
    card = nota.cards()[0]
    card.start_timer()
    col.sched.answerCard(card, 3)
    card = col.get_card(card.id)
    tipo_antes, reps_antes = card.type, card.reps
    print(f"  cartão revisado: type={tipo_antes} reps={reps_antes}")

    # 2ª exportação: regra editada no app + tag nova
    linhas = linhas_v1(regra_q07="Hub: 1 domínio de colisão e 1 de broadcast (camada 1).")
    linhas[0][3] += " editado"
    p2 = os.path.join(OUT, "export-2.txt")
    with open(p2, "w", encoding="utf-8") as f:
        f.write(tsv(linhas))
    r2 = importar_tsv(col, p2)
    print("Importação 2:", r2)
    ok(col.note_count() == 3, f"continua com 3 notas, sem duplicata (tem {col.note_count()})")
    nota = col.get_note(nota.id)
    ok(nota["Verso"].startswith("Hub: 1 domínio"), "campo Verso atualizado")
    ok("editado" in nota.tags, "tags atualizadas")
    card = col.get_card(card.id)
    ok(card.reps == reps_antes and card.type == tipo_antes, "agendamento do cartão preservado na atualização")

    # Arquivo sem os tipos de nota numa coleção nova -> deve falhar (justifica o modelo único)
    col2 = Collection(os.path.join(BASE, "colecao-sem-tipos.anki2"))
    r3 = importar_tsv(col2, p1)
    print("Importação numa coleção sem os tipos:", r3)
    ok(col2.note_count() == 0 or r3["falha_tipo"] > 0, "sem os tipos de nota a importação não cria as notas certas")
    col2.close()

    col.close()

    print(f"\nFalhas: {ok.falhas}")
    shutil.rmtree(BASE, ignore_errors=True)
    sys.exit(1 if ok.falhas else 0)


if __name__ == "__main__":
    main()
