"""Currículo dinâmico: o Flask prepara os dados e o React desenha a página.

Para mudar o conteúdo, edite só o dados.json. O site relê o arquivo a cada visita.
"""
import json
from datetime import date
from pathlib import Path

from flask import Flask, jsonify, redirect, render_template, send_from_directory, url_for

PASTA = Path(__file__).parent
MESES = ["jan", "fev", "mar", "abr", "mai", "jun",
         "jul", "ago", "set", "out", "nov", "dez"]

app = Flask(__name__, static_folder="docs/static", static_url_path="/static")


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


def montar():
    dados = json.loads((PASTA / "dados.json").read_text(encoding="utf-8"))
    for exp in dados["experiencias"]:
        exp["periodo"] = periodo(exp["inicio"], exp["fim"])
        exp["duracao"] = duracao(exp["inicio"], exp["fim"])
    return dados


@app.get("/")
def curriculo():
    return render_template("index.html", d=montar(), base=url_for("static", filename=""))


@app.get("/<any(programacao, ensino):foco>")
def atalho(foco):
    return redirect(url_for("curriculo", foco=foco))


@app.get("/curriculo.pdf")
def baixar_pdf():
    return send_from_directory(PASTA / "docs" / "static", "curriculo.pdf", as_attachment=True,
                               download_name="Curriculo - Antonio Vinicius Lima Lira.pdf")


@app.get("/api/curriculo")
def api():
    return jsonify(montar())


if __name__ == "__main__":
    app.run(debug=True)
