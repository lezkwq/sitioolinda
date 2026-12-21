import { site, destinos, cenas, fotos, galeria, eventos, ambientes, relatos } from './site.mjs';
import { linkWhatsApp, mensagemDireta, mensagemVisita, tipos } from './orcamento.mjs';

const marca = '/images/identidade';
const nomeDaMarca = 'Sítio Olinda. O lugar de gente feliz!';
const externo = 'target="_blank" rel="noopener noreferrer"';
const direto = linkWhatsApp(mensagemDireta);
const visita = linkWhatsApp(mensagemVisita);

const esc = (text) => String(text).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const link = (url, texto, classes = '') => `<a href="${esc(url)}" class="${classes}" ${externo}>${texto}</a>`;
const pedir = (texto) => `<a class="botao" data-orcamento href="${direto}" ${externo}>${texto}</a>`;
const telefoneWhatsApp = () => link(direto, site.telefone);
const logo = (claro = false) => `<img class="marca-completa" src="${marca}/logo${claro ? '-clara' : ''}.png" alt="${nomeDaMarca}" width="858" height="393">`;
const linksNav = (atual) => destinos.map(([titulo, href]) => `<li><a href="${href}"${href === atual ? ' aria-current="page"' : ''}>${titulo}</a></li>`).join('');
const social = () => `${link(site.instagram, 'Instagram')} ${link(direto, 'WhatsApp')}`;

function header(rota) {
  const home = rota === '/';
  return `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
  <header class="cabecalho${home ? ' cabecalho-inicio' : ''}">
    <a class="selo" href="/" aria-label="Sítio Olinda, início"><img src="${marca}/ornamento${home ? '-claro' : ''}.png" alt="" width="442" height="91"></a>
    <nav class="nav-desktop" aria-label="Principal"><ul>${linksNav(rota)}</ul></nav>
    <div class="sociais">${social()}</div>
    <button type="button" class="abrir-menu" aria-expanded="false" aria-controls="menu-celular" hidden>Menu</button>
    <dialog id="menu-celular" class="menu" aria-label="Menu principal">
      <button type="button" class="fechar" data-fechar>Fechar</button>
      ${logo()}
      <nav aria-label="Principal no celular"><ul>${linksNav(rota)}</ul></nav>
      <div class="sociais-menu">${social()}</div>
    </dialog>
  </header>`;
}

function footer(rota) {
  return `<footer class="rodape">
    <div class="miolo rodape-grade">
      <a href="/" class="rodape-marca" aria-label="Sítio Olinda, início">${logo(true)}</a>
      <nav aria-label="Navegação do rodapé"><h2>Navegação</h2><ul>${linksNav(rota)}</ul></nav>
      <div><h2>Contato</h2><address>
        ${link(site.maps, site.endereco)}
        <a href="${site.ligacao}">Ligar ${site.telefone}</a>
        ${link(direto, 'WhatsApp ' + site.telefone)}
      </address></div>
      <div><h2>Links</h2><ul>
        <li>${link(site.instagram, 'Instagram ' + site.perfil)}</li>
        <li><a href="/politica-de-privacidade/">Política de Privacidade</a></li>
      </ul></div>
    </div>
    <p class="miolo direitos">© <span data-ano>${new Date().getFullYear()}</span> Sítio Olinda. Todos os direitos reservados.</p>
  </footer>`;
}

function foto(nome, { decorativa = false, pequena = false, tamanhos = '(min-width: 992px) 25vw, (min-width: 768px) 50vw, 100vw' } = {}) {
  const { alt, foco, largura, altura } = fotos[nome];
  const origem = `/images/fotos/${nome}.jpg`;
  const mini = `/images/galeria/${nome}-mini.jpg`;
  const larguraMini = Math.min(largura, 460);
  const srcset = pequena && larguraMini < largura ? ` srcset="${mini} ${larguraMini}w, ${origem} ${largura}w" sizes="${tamanhos}"` : '';
  return `<img src="${pequena ? mini : origem}"${srcset} alt="${decorativa ? '' : esc(alt)}" width="${largura}" height="${altura}" style="--foco:${foco}" loading="lazy" decoding="async">`;
}

function fundoResponsivo(nome, extra = '') {
  return `<picture class="foto-fundo" aria-hidden="true">
    <source media="(max-width: 767px)" srcset="/images/hero/${nome}-mobile.jpg">
    <img src="/images/hero/${nome}-desktop.jpg" alt="" width="1920" height="1080" ${extra}>
  </picture>`;
}

function abertura() {
  return `<section class="hero" aria-labelledby="titulo" data-cenas="${cenas.join(',')}">
    <div class="hero-fotos" aria-hidden="true">
      <div class="hero-camada visivel">${fundoResponsivo(cenas[0], 'fetchpriority="high"')}</div>
      <div class="hero-camada"></div>
    </div>
    <div class="hero-texto">
      <p>Sítio Olinda <span aria-hidden="true">•</span> Benevides, PA</p>
      <h1 id="titulo">Portão fecha <wbr>e a vida pausa!</h1>
      ${pedir('Consultar uma data')}
    </div>
    <button type="button" class="hero-controle" hidden>Pausar fotos</button>
  </section>`;
}

function viradas(itens, id, titulo, descricao = '') {
  return `<section class="bloco bloco-fotos" id="${id}" aria-labelledby="${id}-titulo">
    <h2 class="manuscrito central" id="${id}-titulo">${titulo}</h2>
    ${descricao ? `<p class="legenda-central">${descricao}</p>` : ''}
    <ul class="viradas">
      ${itens.map(([nome, frente, verso], i) => `<li class="virada" style="--ordem:${i}">
        <button type="button" class="virada-botao" aria-expanded="false" aria-label="${frente}" aria-controls="${id}-${i}">
          <span class="virada-dentro">
            <span class="face frente">${foto(nome, { decorativa: true, pequena: true })}<span>${frente}</span></span>
            <span class="face verso" id="${id}-${i}" aria-hidden="true">${foto(nome, { decorativa: true, pequena: true })}<span>${verso}</span></span>
          </span>
        </button>
      </li>`).join('')}
    </ul>
  </section>`;
}

function numeros() {
  const item = (numero, legenda) => `<div><strong class="digitos" data-numero="${numero}"><span class="so-leitor">${numero}</span><span class="valor" aria-hidden="true">${numero}</span></strong><div>${legenda}</div></div>`;
  return `<section class="faixa faixa-dados" aria-labelledby="dados-titulo">
    ${fundoResponsivo('entardecer', 'loading="lazy" decoding="async"')}
    <div class="miolo faixa-conteudo">
      <h2 class="manuscrito central" id="dados-titulo">O Sítio Olinda no Google</h2>
      <div class="metricas">${item(site.nota, 'Nota de 5')} ${item(site.totalAvaliacoes, link(site.maps, 'Avaliações no Google'))}</div>
    </div>
  </section>`;
}

function galeriaHome() {
  return `<section class="bloco galeria" id="galeria" aria-labelledby="galeria-titulo">
    <h2 class="manuscrito central" id="galeria-titulo">Galeria de fotos</h2>
    <div class="galeria-grade">
      ${galeria.map((nome, i) => `<a href="/images/fotos/${nome}.jpg" data-foto="${i}" aria-label="Ampliar foto ${i + 1}: ${esc(fotos[nome].alt)}">${foto(nome, { pequena: true })}</a>`).join('')}
    </div>
    <dialog class="ampliacao" id="ampliacao" aria-label="Galeria de fotos ampliadas">
      <button type="button" class="fechar" data-fechar>Fechar</button>
      <button type="button" class="seta" data-anterior aria-label="Foto anterior">‹</button>
      <figure><img alt=""><figcaption aria-live="polite"></figcaption></figure>
      <button type="button" class="seta" data-proxima aria-label="Próxima foto">›</button>
    </dialog>
  </section>`;
}

function depoimentos() {
  return `<section class="faixa depoimentos" id="depoimentos" aria-labelledby="depoimentos-titulo">
    ${fundoResponsivo('varanda', 'loading="lazy" decoding="async"')}
    <div class="miolo faixa-conteudo">
      <h2 class="manuscrito central" id="depoimentos-titulo">Depoimentos</h2>
      <div class="relatos-controles" hidden>
        <button type="button" class="seta" aria-label="Depoimento anterior" aria-controls="relatos" data-voltar>‹</button>
        <button type="button" class="seta" aria-label="Próximo depoimento" aria-controls="relatos" data-avancar>›</button>
      </div>
      <ul class="relatos" id="relatos" tabindex="0" aria-label="Avaliações de visitantes">
        ${relatos.map(([nome, relato]) => `<li><figure>
          <figcaption><span>${nome}</span><span class="estrelas" role="img" aria-label="5 de 5 estrelas">★★★★★</span></figcaption>
          <blockquote>${relato}</blockquote>
        </figure></li>`).join('')}
      </ul>
    </div>
  </section>`;
}

function localizacao(incluirTelefone = false) {
  return `<div class="localizacao">
    <h2 class="manuscrito">Como chegar</h2>
    <address>${link(site.maps, site.endereco)}</address>
    <div class="mapa" data-mapa="${esc(site.mapaIncorporado)}" hidden>
      <div class="mapa-convite">
        <p>Ao carregar, seu navegador se conecta ao Google Maps.</p>
        <button type="button" class="botao" data-carregar-mapa>Carregar mapa do Google</button>
      </div>
    </div>
    ${link(site.maps, 'Ver o Sítio Olinda no Google Maps', 'link-mapa')}
    ${incluirTelefone ? `<p><a href="${site.ligacao}">Ligar ${site.telefone}</a></p>` : ''}
  </div>`;
}

function inicio() {
  return `${abertura()}
  <section class="bloco miolo sobre" aria-labelledby="sobre-titulo">
    <h2 class="manuscrito central" id="sobre-titulo">Sobre nós</h2>
    <div class="sobre-grade">
      <p class="manuscrito chamada">Do portão<br> pra dentro</p>
      <p>Na Rua Nações Unidas, em Benevides, um caminho entre flores leva até a área coberta do <a href="/conheca-o-sitio/">Sítio Olinda</a>. Ao lado, o gramado dá espaço para reunir as pessoas ao ar livre.</p>
      <p>Já vimos esse jardim ganhar um corredor de casamento e a varanda se encher de mesas para uma confraternização. Como você imagina o seu dia aqui?</p>
    </div>
  </section>
  ${viradas(eventos, 'eventos', 'Tipos de eventos')}
  ${numeros()}
  ${viradas(ambientes, 'ambientes', 'O que oferecemos', 'Do jardim dá para ver as mesas da varanda. A piscina fica ao ar livre, cercada de verde. Na hora de escolher a montagem, converse com a gente sobre os ambientes que quer usar.')}
  ${galeriaHome()}
  ${depoimentos()}
  <section class="bloco miolo contato-home" aria-labelledby="contato-titulo">
    <div><h2 class="manuscrito" id="contato-titulo">Entre em contato</h2>
      <p>Já sabe o dia da festa? Se ainda estiver escolhendo, pode falar com a gente mesmo assim.</p>${pedir('Pedir orçamento')}
    </div>
    ${localizacao()}
  </section>
  <section class="faixa-visita"><div class="miolo">
    <h2>Quer conhecer o espaço de perto?</h2>
    ${link(visita, 'Combinar uma visita', 'botao botao-claro')}
  </div></section>`;
}

function conheca() {
  return `<section class="titulo-foto">
    ${foto('entrada', { decorativa: true })}
    <h1 class="manuscrito">Conheça o sítio</h1>
  </section>
  <section class="bloco miolo apresentacao" aria-labelledby="portao-titulo"><div>
    <h2 class="manuscrito" id="portao-titulo">Depois do portão</h2>
    <p>Quem chega pela Rua Nações Unidas passa por um portão coberto de flores. Lá dentro, o caminho atravessa o jardim e leva até a varanda. É daqui que a gente vê o gramado ganhar outra cara a cada festa.</p>
    <p>Para um casamento, as cadeiras deixam livre o caminho até o altar. Para um aniversário, o ponto de encontro pode ser a mesa do bolo, debaixo do telhado.</p>
  </div>${logo()}</section>
  <section class="varanda-interna" aria-labelledby="varanda-titulo">
    <div class="varanda-texto"><h2 class="manuscrito" id="varanda-titulo">Uma festa entre o jardim e a varanda</h2>
      <p>Na varanda, as mesas ficam à sombra e de frente para o verde. No jardim, dá para ver como muda a luz quando começa a entardecer. Se você está em dúvida sobre onde montar cada parte da festa, venha caminhar pelo sítio com a gente.</p>
      ${link(visita, 'Combinar uma visita', 'botao botao-claro')}
    </div>
    <picture><source media="(max-width: 767px)" srcset="/images/fotos/varanda.jpg">
      <img src="/images/hero/varanda-desktop.jpg" alt="${fotos.varanda.alt}" width="1920" height="1080" loading="lazy"></picture>
  </section>`;
}

function contato() {
  const perguntas = [
    ['Posso pedir orçamento sem ter uma data?', 'Sim. Marque a opção ‘Ainda não defini a data’ e conte o que pretende comemorar.'],
    ['Como saber se o espaço comporta meus convidados?', 'Mande uma estimativa de pessoas e conte como imagina a montagem. Assim podemos conversar sobre a distribuição das mesas e o uso do jardim.'],
    ['A piscina faz parte da locação?', 'Consulte a gente sobre o uso da piscina antes de reservar. Informe a data e o tipo de evento.'],
    ['A entrada tem acesso para cadeira de rodas?', 'Sim. Se quiser conferir o caminho até um ambiente específico, fale com a gente antes da visita.'],
    ['Como faço para conhecer o sítio?', `Fale com a gente pelo ${link(visita, 'WhatsApp')} e combine um horário antes de vir.`],
  ];
  return `<div class="titulo-interno"><h1 class="manuscrito">Contato</h1></div>
  <section class="bloco miolo central introducao" aria-labelledby="solicite-titulo">
    <h2 class="manuscrito" id="solicite-titulo">Solicite seu orçamento</h2>
    <p>Conte o que você quer comemorar e quantas pessoas pretende convidar. A gente conversa pelo WhatsApp sobre a data e o uso do espaço.</p>
    ${pedir('Pedir orçamento')}
  </section>
  <section class="bloco miolo central instagram" aria-labelledby="instagram-titulo">
    <h2 class="manuscrito" id="instagram-titulo">Nosso Instagram</h2>
    <div>${['caminho', 'festa', 'jantar'].map(nome => foto(nome, { pequena: true, tamanhos: '(min-width: 760px) 33vw, 90vw' })).join('')}</div>
    ${link(site.instagram, 'Acompanhe ' + site.perfil)}
  </section>
  <section class="bloco miolo central contato-interno" aria-label="Localização">${localizacao(true)}</section>
  <section class="bloco miolo faq" aria-labelledby="faq-titulo">
    <h2 class="manuscrito central" id="faq-titulo">Dúvidas sobre a festa</h2>
    ${perguntas.map(([pergunta, resposta]) => `<details name="perguntas"><summary>${pergunta}<span aria-hidden="true"></span></summary><div><p>${resposta}</p></div></details>`).join('')}
  </section>`;
}

function privacidade() {
  return `<div class="titulo-interno"><h1 class="manuscrito">Política de Privacidade</h1></div>
  <article class="bloco texto-privacidade">
    <h2>Quem cuida dos dados</h2>
    <p>O Sítio Olinda, em Benevides, no Pará, é responsável pelo uso das informações que você nos fornece para conversar sobre eventos, orçamentos e visitas. Para falar sobre seus dados, use o WhatsApp ${telefoneWhatsApp()}.</p>
    <h2>Durante a navegação</h2>
    <p>Ao abrir o site, seu navegador envia informações técnicas ao serviço de hospedagem, como endereço IP, página solicitada e dados do navegador. Elas podem ser usadas para entregar as páginas e proteger o serviço.</p>
    <h2>Quando você pede um orçamento</h2>
    <p>Usamos seu nome, o tipo de evento, a data e a estimativa de convidados para preparar a mensagem que você pode encaminhar à nossa equipe. Se ainda não tiver decidido a data ou a quantidade, pode indicar isso no formulário. Os campos ficam na memória da página enquanto ela estiver aberta. O formulário não cria um cadastro no site.</p>
    <h2>Ao abrir o WhatsApp</h2>
    <p>Quando você escolhe continuar, os dados preenchidos passam a fazer parte do link que abre o WhatsApp. Esse serviço pode receber o conteúdo do link antes de você enviar a mensagem. O link também pode ficar no histórico do navegador. Você pode revisar, editar ou desistir do envio. Nossa equipe recebe a mensagem quando você a envia e usa as informações para responder à sua solicitação.</p>
    <h2>Mapa e redes sociais</h2>
    <p>O mapa só é carregado quando você pede. Ao carregar o mapa ou abrir links para Google Maps, Instagram ou WhatsApp, seu navegador se conecta ao respectivo serviço. Essas plataformas seguem suas próprias políticas de privacidade e podem usar cookies. O site não usa cookies próprios de publicidade.</p>
    <h2>Por quanto tempo os dados ficam disponíveis</h2>
    <p>Ao recarregar a página, o formulário deixa de manter os valores na memória do site. A conservação de mensagens e registros de atendimento depende da finalidade da conversa, de uma eventual contratação e de obrigações legais aplicáveis. Os serviços externos têm critérios próprios de conservação.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir confirmação de uso, acesso e correção dos seus dados, informações sobre compartilhamento e, nos casos previstos em lei, bloqueio, anonimização ou exclusão. Quando o uso depender de consentimento, você pode retirá-lo. Entre em contato pelo WhatsApp ${telefoneWhatsApp()} para fazer uma solicitação.</p>
  </article>`;
}

function orcamento() {
  return `<dialog class="orcamento" id="orcamento" aria-labelledby="orcamento-titulo" aria-describedby="orcamento-ajuda">
    <button type="button" class="fechar" data-fechar>Fechar</button>
    <h2 class="manuscrito" id="orcamento-titulo">Vamos falar da sua festa?</h2>
    <p id="orcamento-ajuda">Você pode revisar a mensagem no WhatsApp antes de enviar.</p>
    <form novalidate autocomplete="off">
      <label for="nome">Seu nome</label>
      <input id="nome" name="nome" required aria-describedby="nome-erro">
      <p class="erro" id="nome-erro" hidden></p>
      <label for="tipo">Tipo de evento</label>
      <select id="tipo" name="tipo" required aria-describedby="tipo-erro"><option value="">Escolha uma opção</option>${tipos.map(tipo => `<option>${tipo}</option>`).join('')}</select>
      <p class="erro" id="tipo-erro" hidden></p>
      <label for="data">Data da festa</label>
      <div class="data-campo">
        <input id="data" name="data" type="text" inputmode="numeric" placeholder="DD/MM/AAAA" maxlength="10" aria-describedby="data-erro">
        <input id="calendario" name="calendario" type="date" aria-label="Calendário da data da festa">
      </div>
      <p class="erro" id="data-erro" hidden></p>
      <label class="opcao" for="sem-data"><input id="sem-data" type="checkbox"> Ainda não defini a data</label>
      <label for="convidados">Quantidade estimada de convidados</label>
      <input id="convidados" name="convidados" inputmode="numeric" aria-describedby="convidados-erro">
      <p class="erro" id="convidados-erro" hidden></p>
      <label class="opcao" for="sem-convidados"><input id="sem-convidados" type="checkbox"> Ainda não sei</label>
      <p class="privacidade-link"><a href="/politica-de-privacidade/" ${externo}>Política de Privacidade</a></p>
      <button type="submit" class="botao">Continuar no WhatsApp</button>
    </form>
  </dialog>`;
}

export function render({ caminho, pagina, titulo, descricao }) {
  const url = site.origem + caminho;
  const og = site.origem + marca + '/og.png';
  const paginas = { inicio, sitio: conheca, contato, privacidade };
  const dados = {
    '@context': 'https://schema.org', '@type': 'EventVenue', name: site.nome,
    telephone: '+55 91 98404-5775', url: site.origem, sameAs: [site.instagram],
    address: { '@type': 'PostalAddress', streetAddress: 'Rua Nações Unidas, 407', addressLocality: 'Benevides',
      addressRegion: 'PA', postalCode: '68795-000', addressCountry: 'BR' },
  };
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descricao)}">
  <meta name="robots" content="noindex,follow">
  <meta name="theme-color" content="#293c2a">
  <link rel="canonical" href="${url}">
  ${[16, 32, 48].map(size => `<link rel="icon" type="image/png" sizes="${size}x${size}" href="${marca}/favicon-${size}.png">`).join('\n  ')}
  ${[16, 32, 48].map(size => `<link rel="icon" type="image/png" media="(prefers-color-scheme: dark)" sizes="${size}x${size}" href="${marca}/favicon-${size}-claro.png">`).join('\n  ')}
  <link rel="apple-touch-icon" href="${marca}/favicon-180.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Sítio Olinda">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descricao)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${og}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${nomeDaMarca}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(titulo)}">
  <meta name="twitter:description" content="${esc(descricao)}">
  <meta name="twitter:image" content="${og}">
  <meta name="twitter:image:alt" content="${nomeDaMarca}">
  <link rel="stylesheet" href="/assets/site.css">
  <script type="application/ld+json">${JSON.stringify(dados)}</script>
  <script type="module" src="/assets/site-cliente.mjs"></script>
</head>
<body>
  ${header(caminho)}
  <main id="conteudo">${paginas[pagina]()}</main>
  ${footer(caminho)}
  ${orcamento()}
</body>
</html>
`;
}
