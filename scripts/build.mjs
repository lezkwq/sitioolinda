import { access, cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fotos, cenas, rotas, site } from '../src/site.mjs';
import { render } from '../src/paginas.mjs';

const raiz = fileURLToPath(new URL('../', import.meta.url));
const dist = join(raiz, 'dist');
const publico = join(raiz, 'public');
const arquivos = [
  ...Object.keys(fotos).flatMap(nome => [`images/fotos/${nome}.jpg`, `images/galeria/${nome}-mini.jpg`]),
  ...cenas.flatMap(nome => ['desktop', 'mobile'].map(variante => `images/hero/${nome}-${variante}.jpg`)),
  ...['logo', 'logo-clara', 'ornamento', 'ornamento-claro', 'og', 'favicon-16', 'favicon-32', 'favicon-48', 'favicon-180']
    .map(nome => `images/identidade/${nome}.png`),
  ...[16, 32, 48].map(size => `images/identidade/favicon-${size}-claro.png`),
  ...['sacramento', 'cormorant', 'source-sans-3'].map(nome => `fonts/${nome}.woff2`),
];

await Promise.all(arquivos.map(arquivo => access(join(publico, arquivo))));
await rm(dist, { recursive: true, force: true });
await cp(publico, dist, { recursive: true });

const assets = join(dist, 'assets');
await mkdir(assets);
await Promise.all(['site.css', 'site-cliente.mjs', 'site.mjs', 'orcamento.mjs'].map(nome => cp(join(raiz, 'src', nome), join(assets, nome))));
await Promise.all(rotas.map(async rota => {
  const pasta = join(dist, rota.caminho);
  await mkdir(pasta, { recursive: true });
  await writeFile(join(pasta, 'index.html'), render(rota));
}));
const urls = rotas.map(rota => `  <url><loc>${site.origem}${rota.caminho}</loc></url>`).join('\n');
await writeFile(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nDisallow:\n');
console.log('Site estático gerado em dist/ com 4 rotas.');
