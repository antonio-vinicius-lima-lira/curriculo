"""Currículo dinâmico em Flask.

Para mudar o conteúdo, edite só o dados.json. O site relê o arquivo a cada visita.
"""
import json
from datetime import date
from pathlib import Path

from flask import Flask, abort, jsonify, render_template, send_from_directory, url_for

PASTA = Path(__file__).parent
MESES = ["jan", "fev", "mar", "abr", "mai", "jun",
         "jul", "ago", "set", "out", "nov", "dez"]

app = Flask(__name__)


def carregar_dados():
    return json.loads((PASTA / "dados.json").read_text(encoding="utf-8"))


def ler_mes(texto):
    """Transforma "2025-03" em (2025, 3)."""
    ano, mes = texto.split("-")
    return int(ano), int(mes)


def periodo(inicio, fim):
    """Ex.: "mar 2025 até hoje"."""
    def formatar(texto):
        ano, mes = ler_mes(texto)
        return f"{MESES[mes - 1]} {ano}"
    return f"{formatar(inicio)} até {formatar(fim) if fim else 'hoje'}"


def duracao(inicio, fim, hoje=None):
    """Tempo no cargo, contando o mês de entrada e o de saída."""
    hoje = hoje or date.today()
    ano_i, mes_i = ler_mes(inicio)
    ano_f, mes_f = ler_mes(fim) if fim else (hoje.year, hoje.month)
    total = max((ano_f - ano_i) * 12 + (mes_f - mes_i) + 1, 1)
    anos, meses = divmod(total, 12)
    partes = []
    if anos:
        partes.append(f"{anos} ano" + ("s" if anos > 1 else ""))
    if meses:
        partes.append(f"{meses} " + ("meses" if meses > 1 else "mês"))
    return " e ".join(partes)


def montar(foco):
    """Prepara o currículo para um foco: tudo, programacao ou ensino."""
    dados = carregar_dados()
    if foco not in dados["focos"]:
        abort(404)

    for exp in dados["experiencias"]:
        exp["periodo"] = periodo(exp["inicio"], exp["fim"])
        exp["duracao"] = duracao(exp["inicio"], exp["fim"])

    if foco != "tudo":
        # A experiência do foco escolhido vem primeiro; as outras continuam na ordem.
        dados["experiencias"].sort(key=lambda e: e["foco"] != foco)
        dados["competencias"] = [c for c in dados["competencias"] if foco in c["focos"]]
    if foco == "ensino":
        dados["projetos"] = []

    # Um pino só fica ligado se algum item da página usa aquela tecnologia.
    itens = dados["experiencias"] + dados["projetos"] + dados["certificados"]
    dados["pinos"] = [
        {"nome": p, "total": sum(p in i["tags"] for i in itens)} for p in dados["pinos"]
    ]
    return dados


def pagina(foco, link, arquivo):
    """link(foco) e arquivo(nome) mudam entre o site Flask e a versão estática."""
    dados = montar(foco)
    return render_template("index.html", d=dados, foco=foco,
                           atual=dados["focos"][foco], link=link, arquivo=arquivo)


@app.get("/")
@app.get("/<foco>")
def curriculo(foco="tudo"):
    return pagina(
        foco,
        link=lambda f: url_for("curriculo") if f == "tudo" else url_for("curriculo", foco=f),
        arquivo=lambda nome: url_for("static", filename=nome),
    )


@app.get("/curriculo.pdf")
def baixar_pdf():
    return send_from_directory(PASTA / "static", "curriculo.pdf", as_attachment=True,
                               download_name="Curriculo - Antonio Vinicius Lima Lira.pdf")


@app.get("/api/curriculo")
def api():
    return jsonify(montar("tudo"))


if __name__ == "__main__":
    app.run(debug=True)
