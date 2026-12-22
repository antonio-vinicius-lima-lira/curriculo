"""Gera uma cópia do site em HTML puro na pasta docs/, para usar no GitHub Pages.

O GitHub Pages não roda Python. Rode este arquivo de novo sempre que mudar o dados.json.
"""
import shutil

from app import PASTA, app, carregar_dados, pagina

SAIDA = PASTA / "docs"


def gerar():
    if SAIDA.exists():
        shutil.rmtree(SAIDA)
    shutil.copytree(PASTA / "static", SAIDA / "static")
    (SAIDA / ".nojekyll").touch()

    for foco in carregar_dados()["focos"]:
        nome = "index.html" if foco == "tudo" else f"{foco}.html"
        with app.test_request_context():
            html = pagina(
                foco,
                link=lambda f: "index.html" if f == "tudo" else f"{f}.html",
                arquivo=lambda n: f"static/{n}",
            )
        (SAIDA / nome).write_text(html, encoding="utf-8")
    print(f"Site gerado em {SAIDA}")


if __name__ == "__main__":
    gerar()
