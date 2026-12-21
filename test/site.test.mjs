import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { ambientes, cenas, eventos, fotos, galeria, rotas, site } from '../src/site.mjs';
import { render } from '../src/paginas.mjs';
import { dataISO, errosDoPedido, hojeEmBelem, linkWhatsApp, mensagemDireta, mensagemOrcamento, mensagemVisita } from '../src/orcamento.mjs';

const base = { nome: "André + D’Ávila", tipo: 'Casamento', data: '07/07/2028', convidados: '80', semData: false, semConvidados: false };

test('Datas em Belem, zeros à esquerda, anos bissextos e virada de ano', () => {
  assert.equal(hojeEmBelem(new Date('2027-01-01T02:59:59Z')), '2026-12-31');
  assert.equal(hojeEmBelem(new Date('2027-01-01T03:00:00Z')), '2027-01-01');
  assert.equal(dataISO(' 07/07/2028 '), '2028-07-07');
  assert.equal(dataISO('29/02/2028'), '2028-02-29');
  for (const data of ['31/02/2028', '29/02/2027', '00/07/2028', '01/00/2028', '01/13/2028', '7/7/28', '07072028']) {
    assert.equal(dataISO(data), null, data);
  }
  assert.deepEqual(errosDoPedido(base, '2028-07-07'), {});
  assert.ok(errosDoPedido(base, '2028-07-08').data);
});

test('A mensagem preserva acentos, espaços, mais e apóstrofos', () => {
  const texto = mensagemOrcamento(base);
  assert.equal(texto, "Oi! Meu nome é André + D’Ávila. Gostaria de pedir um orçamento para o Sítio Olinda.\n\nEvento: Casamento\nData: 07/07/2028\nConvidados: 80\n\nVocês têm disponibilidade para esse dia?");
  const ascii = mensagemOrcamento({ ...base, nome: "D'Ávila" });
  for (const mensagem of [texto, ascii, mensagemDireta, mensagemVisita]) {
    const url = new URL(linkWhatsApp(mensagem));
    assert.equal(url.origin, 'https://wa.me');
    assert.equal(url.pathname, '/5591984045775');
    assert.equal(url.searchParams.get('text'), mensagem);
    assert.equal([...url.searchParams.keys()].length, 1);
  }
});

test('As indefinições são independentes e só a data determina a pergunta', () => {
  const opcoes = { ...base, tipo: 'Outro evento', nome: 'Ana Luísa', data: '', convidados: '', semData: true, semConvidados: true };
  assert.deepEqual(errosDoPedido(opcoes, '2028-07-07'), {});
  assert.equal(mensagemOrcamento(opcoes), 'Oi! Meu nome é Ana Luísa. Gostaria de pedir um orçamento para o Sítio Olinda.\n\nEvento: Outro evento\nData: Ainda não definida\nConvidados: Ainda não sei\n\nComo funciona a locação?');
  assert.match(mensagemOrcamento({ ...base, semConvidados: true }), /Convidados: Ainda não sei\n\nVocês/);
  assert.match(mensagemOrcamento({ ...base, semData: true }), /Convidados: 80\n\nComo funciona/);
  assert.deepEqual(Object.keys(errosDoPedido({ ...base, nome: ' ', tipo: '', data: '31/02/2028', convidados: '0' }, '2028-01-01')), ['nome', 'tipo', 'data', 'convidados']);
  for (const convidados of ['-1', '+1', '1.5', '1e3', '0', '00']) assert.ok(errosDoPedido({ ...base, convidados }, '2028-01-01').convidados);
  assert.deepEqual(errosDoPedido({ ...base, convidados: '90000000000000000000' }, '2028-01-01'), {});
});

test('A galeria tem 16 fotografias distintas e as quatro cenas têm duas orientações', async () => {
  assert.equal(galeria.length, 16);
  assert.equal(new Set(galeria).size, galeria.length);
  assert.equal(cenas.length, 4);
  assert.equal(new Set(cenas).size, cenas.length);
  for (const nome of [...galeria, ...eventos.map(item => item[0]), ...ambientes.map(item => item[0])]) assert.ok(fotos[nome], nome);
  const pastas = {
    fotos: Object.keys(fotos).map(nome => `${nome}.jpg`),
    galeria: Object.keys(fotos).map(nome => `${nome}-mini.jpg`),
    hero: cenas.flatMap(nome => ['desktop', 'mobile'].map(variante => `${nome}-${variante}.jpg`)),
  };
  for (const [pasta, arquivos] of Object.entries(pastas)) {
    const url = new URL(`../public/images/${pasta}/`, import.meta.url);
    assert.deepEqual((await readdir(url)).sort(), arquivos.sort());
    for (const nome of arquivos) {
      const dados = await readFile(new URL(nome, url));
      assert.equal(dados.readUInt16BE(), 0xffd8, nome);
      assert.equal(dados.readUInt16BE(dados.length - 2), 0xffd9, nome);
      if (pasta === 'galeria') assert.ok(dados.length <= 102400, nome);
      if (pasta === 'hero') assert.ok(dados.length <= (nome.includes('mobile') ? 204800 : 358400), nome);
    }
  }
});

test('As quatro rotas têm HTML semântico e metadados próprios para prévia', () => {
  for (const rota of rotas) {
    const html = render(rota);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, rota.caminho);
    assert.match(html, /<html lang="pt-BR">/);
    assert.match(html, /name="robots" content="noindex,follow"/);
    assert.ok(html.includes(`https://sitioolinda.vercel.app${rota.caminho}`));
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    assert.ok(!html.includes('data:image/'));
  }
});

test('As páginas com localização incluem o mapa oficial com carregamento adiado', () => {
  for (const rota of rotas.filter(({ pagina }) => pagina === 'inicio' || pagina === 'contato')) {
    const html = render(rota);
    const mapas = html.match(/<iframe\b[^>]+>/g) ?? [];
    assert.equal(mapas.length, 1, rota.caminho);
    assert.ok(mapas[0].includes(`src="${site.mapaIncorporado.replaceAll('&', '&amp;')}"`));
    assert.match(mapas[0], /\bloading="lazy"/);
    assert.doesNotMatch(html, /data-carregar-mapa|Carregar mapa do Google/);
  }
});
