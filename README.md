# Currículo em Flask

## Rodar no computador (Windows)

1. Instale o Python 3.9 ou mais novo em https://www.python.org e marque "Add Python to PATH".
2. Abra o terminal nesta pasta e rode:

```
pip install -r requirements.txt
python app.py
```

3. Abra http://127.0.0.1:5000

## Páginas

- `/` mostra tudo
- `/programacao` põe os projetos e o trabalho de desenvolvedor primeiro
- `/ensino` põe o trabalho de professor primeiro
- `/curriculo.pdf` baixa o PDF
- `/api/curriculo` devolve os dados em JSON

## Mudar o conteúdo

Edite só o `dados.json` e atualize a página. O tempo em cada cargo é calculado sozinho.
Para trocar o PDF, substitua `static/curriculo.pdf`.

## Publicar

- **PythonAnywhere:** roda o site em Python. Envie a pasta, crie um app Flask e aponte para `app.py`.
- **GitHub Pages:** não roda Python. Rode `python gerar_estatico.py` e publique a pasta `docs`.

Antes de publicar, não use `python app.py` como servidor: ele liga o modo de depuração, que é só para o seu computador.
