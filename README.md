# Minha Figurinha Copa 2026

Projeto pronto para deploy na Netlify.

## Estrutura

- `index.html`: funil completo em arquivo unico.
- `netlify/functions/figurinha.js`: function que chama a OpenAI sem expor a chave no navegador.
- `netlify.toml`: configuracao da Netlify.

## Variaveis na Netlify

Configure em Site configuration > Environment variables:

- `OPENAI_API_KEY`: sua chave da OpenAI.
- `OPENAI_MODEL`: opcional. Padrao: `gpt-5`.

## Deploy

Via painel da Netlify:

1. Suba a pasta `netlify-deploy` ou conecte este repositorio.
2. Configure `OPENAI_API_KEY`.
3. Faça deploy.

O HTML ja usa `/.netlify/functions/figurinha` como proxy padrao.
