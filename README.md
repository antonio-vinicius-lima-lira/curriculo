# Currículo dinâmico

Site de currículo feito com Python (Flask) e React, com animações em Motion.

**Ver no ar:** https://antonio-vinicius-lima-lira.github.io/curriculo/

## Como funciona

- O Flask lê o `dados.json`, calcula o tempo em cada cargo e entrega os dados.
- O React monta a página, com três focos (Programação, Tudo e Ensino) e filtro por tecnologia no chip.
- `/api/curriculo` devolve os dados em JSON.

Links diretos: `?foco=programacao` e `?foco=ensino`.

## Rodar no computador

Precisa do Python 3.9 ou mais novo.

```
pip install -r requirements.txt
python app.py
```

Abra http://127.0.0.1:5000

## Mudar o conteúdo

Edite só o `dados.json`. Depois rode `python gerar_estatico.py` e envie as mudanças, porque o GitHub Pages mostra a cópia da pasta `docs`.

## Mudar a aparência

O código React fica em `frontend/`. Precisa do Node.js:

```
cd frontend
npm install
npm run build
```

O `python app.py` liga o modo de depuração e serve só para o seu computador.
