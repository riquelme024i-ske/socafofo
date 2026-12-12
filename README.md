# SOCA FOFO (versão React)

Site dos atletas da equipe, em Vite + React 19 + TypeScript + Tailwind 4 + Motion.
A versão antiga (HTML/CSS/JS puro) continua em `../socafofo/` como reserva.

## Rodar no computador

```
npm install
npm run dev
```

Abre em http://localhost:5173 e atualiza sozinho quando um arquivo muda.

## Gerar a versão para publicar

```
npm run build
```

O resultado fica na pasta **`dist/`**. É ela (e só ela) que sobe no Netlify.
Ela já leva o `_headers` (cabeçalhos de segurança), as fotos de `public/img/` e a página `privacidade.html`.

Para conferir o build antes de subir: `npx vite preview` (abre em http://localhost:4173).

## Onde mexer

- Dados dos atletas: `src/data/dados.ts` (fonte: `../_info/atletas.md`; nunca inventar).
- Textos fixos e microtextos: `src/lib/textos.ts`.
- Fotos: `public/img/`.
