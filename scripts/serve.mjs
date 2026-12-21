import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('../dist', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};
const porta = Number(process.env.PORT ?? 4173);
createServer(async (pedido, resposta) => {
  try {
    const url = new URL(pedido.url, 'http://localhost');
    const caminho = decodeURIComponent(url.pathname);
    let arquivo = resolve(raiz, `.${caminho}`);
    if (arquivo !== raiz && !arquivo.startsWith(raiz + sep)) throw new Error('Caminho inválido');
    let dados = await stat(arquivo);
    if (dados.isDirectory()) {
      if (!caminho.endsWith('/')) {
        resposta.writeHead(308, { location: `${url.pathname}/${url.search}` }).end();
        return;
      }
      arquivo = resolve(arquivo, 'index.html');
      dados = await stat(arquivo);
    }
    if (!dados.isFile()) throw new Error('Arquivo inválido');
    resposta.writeHead(200, {
      'Content-Type': mime[extname(arquivo)] ?? 'application/octet-stream',
      'Content-Length': dados.size,
      'X-Robots-Tag': 'noindex',
      'X-Content-Type-Options': 'nosniff',
    });
    if (pedido.method === 'HEAD') resposta.end();
    else createReadStream(arquivo).on('error', () => resposta.destroy()).pipe(resposta);
  } catch {
    resposta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Página não encontrada.');
  }
}).listen(porta, '127.0.0.1', () => console.log(`http://127.0.0.1:${porta}/`));
