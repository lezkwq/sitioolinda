# Sítio Olinda

Site institucional estático em português para o espaço de eventos em Benevides, PA.

## Desenvolvimento

Use Node.js 22 ou superior.

```sh
npm ci
npm run dev
```

O servidor local abre em `http://127.0.0.1:4173/`. A variável `PORT` permite trocar a porta.

## Verificação e hospedagem

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

A compilação gera HTML em `dist/` para as quatro rotas, com todos os recursos visuais e fontes servidos localmente. Na Vercel, use `npm run build`, diretório de saída `dist` e a branch `main` do repositório. A prévia usa `noindex` e mantém o sitemap preparado.

O formulário prepara a mensagem em memória e abre o WhatsApp. O navegador carrega o mapa oficial ao se aproximar da seção “Como chegar”. Dados de contato, fotos, links e rotas ficam em `src/site.mjs`.
