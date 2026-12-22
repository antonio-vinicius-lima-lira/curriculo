"""Gera docs/index.html, a cópia em HTML puro que o GitHub Pages mostra.

O GitHub Pages não roda Python. Rode este arquivo de novo sempre que mudar o dados.json.
"""
from flask import render_template

from app import PASTA, app, montar


def gerar():
    with app.test_request_context():
        html = render_template("index.html", d=montar(), base="static/")
    destino = PASTA / "docs" / "index.html"
    destino.write_text(html, encoding="utf-8")
    print(f"Página gerada em {destino}")


if __name__ == "__main__":
    gerar()
