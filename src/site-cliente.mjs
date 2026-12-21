import { dataISO, errosDoPedido, hojeEmBelem, linkWhatsApp, mensagemOrcamento } from './orcamento.mjs';

const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
const duracaoModal = 230;

function dialogo(elemento) {
  let acionador;
  let fechamento;

  function limpar() {
    clearTimeout(fechamento);
    elemento.classList.remove('fechando');
    document.body.classList.toggle('modal-aberto', Boolean(document.querySelector('dialog[open]')));
    if (acionador?.isConnected) acionador.focus({ preventScroll: true });
  }

  function fechar() {
    if (!elemento.open || elemento.classList.contains('fechando')) return;
    if (reduzir.matches) elemento.close();
    else {
      elemento.classList.add('fechando');
      fechamento = setTimeout(() => elemento.close(), duracaoModal);
    }
  }

  elemento.querySelector('[data-fechar]').addEventListener('click', fechar);
  elemento.addEventListener('close', limpar);
  elemento.addEventListener('cancel', evento => {
    evento.preventDefault();
    fechar();
  });
  elemento.addEventListener('keydown', evento => {
    if (evento.key !== 'Tab') return;
    const controles = [...elemento.querySelectorAll('a[href], button, input, select, [tabindex="0"]')]
      .filter(controle => !controle.disabled && controle.getClientRects().length);
    const primeiro = controles[0];
    const ultimo = controles.at(-1);
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo?.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro?.focus();
    }
  });

  return {
    abrir(origem, foco) {
      if (elemento.open) return;
      acionador = origem;
      elemento.showModal();
      document.body.classList.add('modal-aberto');
      foco?.focus({ preventScroll: true });
    },
    fechar,
  };
}

function menu() {
  const painel = document.querySelector('#menu-celular');
  const botao = document.querySelector('.abrir-menu');
  const controle = dialogo(painel);
  botao.hidden = false;
  botao.closest('.cabecalho').classList.add('menu-pronto');
  botao.addEventListener('click', () => {
    controle.abrir(botao, painel.querySelector('[data-fechar]'));
    botao.setAttribute('aria-expanded', 'true');
  });
  painel.addEventListener('close', () => botao.setAttribute('aria-expanded', 'false'));
  painel.addEventListener('click', evento => {
    if (evento.target.closest('a')) controle.fechar();
  });
  matchMedia('(min-width: 856px)').addEventListener('change', evento => {
    if (evento.matches) controle.fechar();
  });
}

function formulario() {
  const modal = document.querySelector('#orcamento');
  const controle = dialogo(modal);
  const form = modal.querySelector('form');
  const { nome, tipo, data, calendario, convidados } = form.elements;
  const semData = form.querySelector('#sem-data');
  const semConvidados = form.querySelector('#sem-convidados');
  const campos = { nome, tipo, data, convidados };

  function mostrarErro(campo, texto = '') {
    const erro = document.getElementById(`${campo.id}-erro`);
    erro.hidden = !texto;
    erro.textContent = texto;
    if (texto) campo.setAttribute('aria-invalid', 'true');
    else campo.removeAttribute('aria-invalid');
  }

  for (const campo of Object.values(campos)) {
    campo.addEventListener('input', () => mostrarErro(campo));
  }
  data.addEventListener('input', () => {
    if (/^\d{8}$/.test(data.value)) data.value = data.value.replace(/^(\d{2})(\d{2})(\d{4})$/, '$1/$2/$3');
    calendario.value = dataISO(data.value) ?? '';
  });
  calendario.addEventListener('input', () => {
    data.value = calendario.value.split('-').reverse().join('/');
    mostrarErro(data);
  });
  semData.addEventListener('change', () => {
    data.disabled = calendario.disabled = semData.checked;
    if (semData.checked) mostrarErro(data);
  });
  semConvidados.addEventListener('change', () => {
    convidados.disabled = semConvidados.checked;
    if (semConvidados.checked) mostrarErro(convidados);
  });

  document.querySelectorAll('[data-orcamento]').forEach(botao => {
    botao.addEventListener('click', evento => {
      evento.preventDefault();
      calendario.min = hojeEmBelem();
      controle.abrir(botao, nome);
    });
  });
  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const pedido = {
      nome: nome.value,
      tipo: tipo.value,
      data: data.value,
      convidados: convidados.value,
      semData: semData.checked,
      semConvidados: semConvidados.checked,
    };
    const erros = errosDoPedido(pedido);
    for (const [campo, input] of Object.entries(campos)) mostrarErro(input, erros[campo]);
    const primeiro = Object.keys(erros)[0];
    if (primeiro) {
      campos[primeiro].focus();
      return;
    }
    window.open(linkWhatsApp(mensagemOrcamento(pedido)), '_blank', 'noopener,noreferrer');
  });
}

function trocarFotos(hero) {
  const cenas = hero.dataset.cenas.split(',');
  const mobile = matchMedia('(max-width: 767px)');
  const botao = hero.querySelector('.hero-controle');
  const camadas = [...hero.querySelectorAll('.hero-camada')];
  const intervalo = 5000;
  const dissolve = 1500;
  const falharam = new Set();
  let atual = 0;
  let ativa = camadas[0];
  let dentroDaTela = true;
  let emPausa = false;
  let timer;
  let desde;
  let restante = intervalo;
  let proxima = null;
  let trocando = false;
  let versao = 0;
  let animacoes = new Set();

  function rodando() {
    return !reduzir.matches && !emPausa && dentroDaTela && !document.hidden;
  }

  function acompanhar(animacao) {
    animacoes.add(animacao);
    if (!rodando()) animacao.pause();
    animacao.finished.then(() => animacoes.delete(animacao), () => animacoes.delete(animacao));
    return animacao;
  }

  function zoom(camada) {
    if (reduzir.matches) return;
    camada.querySelector('img').getAnimations().forEach(animacao => animacao.cancel());
    acompanhar(camada.querySelector('img').animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.055)' }],
      { duration: intervalo + dissolve, fill: 'forwards' },
    ));
  }

  function destino(indice) {
    return `/images/hero/${cenas[indice]}-${mobile.matches ? 'mobile' : 'desktop'}.jpg`;
  }

  async function carregar(indice) {
    const foto = new Image();
    const url = destino(indice);
    foto.alt = '';
    foto.src = url;
    try {
      await foto.decode();
      falharam.delete(url);
      return foto;
    } catch {
      falharam.add(url);
      return null;
    }
  }

  function preparar() {
    let indice = (atual + 1) % cenas.length;
    while (indice !== atual && falharam.has(destino(indice))) indice = (indice + 1) % cenas.length;
    if (indice === atual) {
      falharam.clear();
      indice = (atual + 1) % cenas.length;
    }
    proxima = { indice, foto: carregar(indice) };
  }

  function agendar() {
    if (!rodando() || timer || trocando) return;
    desde = performance.now();
    timer = setTimeout(() => {
      timer = undefined;
      avancar();
    }, restante);
  }

  function sincronizar() {
    botao.textContent = reduzir.matches ? 'Próxima foto' : emPausa ? 'Retomar fotos' : 'Pausar fotos';
    if (!rodando()) {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
        restante = Math.max(0, restante - (performance.now() - desde));
      }
      animacoes.forEach(animacao => animacao.pause());
      return;
    }
    if (!proxima) preparar();
    animacoes.forEach(animacao => animacao.play());
    agendar();
  }

  async function avancar(manual = false) {
    if (trocando || (!manual && !rodando())) return;
    trocando = true;
    if (!proxima) preparar();
    const alvo = proxima;
    const pedido = versao;
    const foto = await alvo.foto;
    trocando = false;
    restante = intervalo;
    if (pedido !== versao || (!manual && !rodando())) {
      agendar();
      return;
    }
    if (!foto) {
      preparar();
      agendar();
      return;
    }
    const anterior = ativa;
    const nova = camadas.find(camada => camada !== anterior);
    const quadro = document.createElement('picture');
    quadro.className = 'foto-fundo';
    quadro.append(foto);
    nova.replaceChildren(quadro);
    nova.style.zIndex = '1';
    anterior.style.zIndex = '0';
    nova.classList.add('visivel');
    ativa = nova;
    atual = alvo.indice;
    proxima = null;
    if (!reduzir.matches) {
      zoom(nova);
      const entrada = acompanhar(nova.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dissolve }));
      entrada.finished.then(() => {
        anterior.classList.remove('visivel');
        anterior.querySelector('img')?.getAnimations().forEach(animacao => animacao.cancel());
      }, () => anterior.classList.remove('visivel'));
    } else {
      anterior.classList.remove('visivel');
    }
    hero.dataset.cenaAtiva = cenas[atual];
    sincronizar();
  }

  botao.hidden = false;
  hero.dataset.cenaAtiva = cenas[atual];
  botao.addEventListener('click', () => {
    if (reduzir.matches) avancar(true);
    else {
      emPausa = !emPausa;
      sincronizar();
    }
  });
  reduzir.addEventListener('change', () => {
    if (reduzir.matches) camadas.forEach(camada => camada.getAnimations({ subtree: true }).forEach(animacao => animacao.cancel()));
    else zoom(ativa);
    sincronizar();
  });
  mobile.addEventListener('change', async () => {
    const pedido = ++versao;
    const camada = ativa;
    proxima = null;
    const foto = await carregar(atual);
    if (pedido !== versao || camada !== ativa || !foto) return;
    const picture = camada.querySelector('picture');
    picture.replaceChildren(foto);
    zoom(camada);
    sincronizar();
  });
  new IntersectionObserver(([entrada]) => {
    dentroDaTela = entrada.isIntersecting;
    sincronizar();
  }, { threshold: .06 }).observe(hero);
  document.addEventListener('visibilitychange', sincronizar);
  zoom(ativa);
  sincronizar();
}

function virarFotos() {
  const viradas = [...document.querySelectorAll('.virada-botao')];
  let aberta = null;
  let porMouse = false;

  function estado(botao, virar) {
    const verso = document.getElementById(botao.getAttribute('aria-controls'));
    botao.setAttribute('aria-expanded', String(virar));
    verso.setAttribute('aria-hidden', String(!virar));
    if (virar) botao.setAttribute('aria-describedby', verso.id);
    else botao.removeAttribute('aria-describedby');
  }
  function trocar(botao, mouse = false) {
    if (aberta) estado(aberta, false);
    aberta = botao;
    porMouse = mouse;
    if (botao) estado(botao, true);
  }
  for (const botao of viradas) {
    botao.addEventListener('pointerenter', evento => {
      if (evento.pointerType === 'mouse') trocar(botao, true);
    });
    botao.addEventListener('pointerleave', evento => {
      if (evento.pointerType === 'mouse' && aberta === botao && porMouse) trocar(null);
    });
    botao.addEventListener('click', () => trocar(aberta === botao ? null : botao));
    botao.addEventListener('keydown', evento => {
      if (evento.key === 'Escape' && aberta) {
        evento.preventDefault();
        trocar(null);
      }
    });
  }

  if (reduzir.matches) return;
  const observar = new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      if (!entrada.isIntersecting) continue;
      observar.unobserve(entrada.target);
      entrada.target.classList.add('entrada-animada');
    }
  }, { threshold: .15 });
  document.querySelectorAll('.virada').forEach(item => observar.observe(item));
}

function contar() {
  const faixa = document.querySelector('.faixa-dados');
  if (!faixa || reduzir.matches) return;
  const observar = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    observar.disconnect();
    for (const item of faixa.querySelectorAll('.digitos')) {
      const valor = item.querySelector('.valor');
      valor.replaceChildren(...[...item.dataset.numero].map(caractere => {
        if (!/\d/.test(caractere) || caractere === '0') return document.createTextNode(caractere);
        const janela = document.createElement('span');
        const coluna = document.createElement('span');
        janela.className = 'digito-janela';
        coluna.className = 'digito-coluna';
        coluna.style.setProperty('--fim', `-${Number(caractere)}em`);
        for (let digito = 0; digito <= Number(caractere); digito++) {
          const passo = document.createElement('span');
          passo.textContent = digito;
          coluna.append(passo);
        }
        janela.append(coluna);
        return janela;
      }));
    }
  }, { threshold: .3 });
  observar.observe(faixa);
}

function ampliar() {
  const modal = document.querySelector('#ampliacao');
  const links = [...document.querySelectorAll('[data-foto]')];
  const controle = dialogo(modal);
  const fechar = modal.querySelector('[data-fechar]');
  const img = modal.querySelector('img');
  const legenda = modal.querySelector('figcaption');
  let atual = 0;
  let inicial;
  let toqueFechar;
  let esperaFechar;

  function ir(indice) {
    atual = (indice + links.length) % links.length;
    const link = links[atual];
    img.src = link.href;
    img.alt = link.querySelector('img').alt;
    legenda.textContent = `${atual + 1} de ${links.length}`;
  }
  links.forEach((link, indice) => link.addEventListener('click', evento => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    ir(indice);
    controle.abrir(link, fechar);
  }));
  // Após um gesto horizontal, alguns navegadores suprimem o clique do próximo toque.
  fechar.addEventListener('pointerdown', evento => {
    if (evento.pointerType === 'touch') toqueFechar = { x: evento.clientX, y: evento.clientY };
  });
  fechar.addEventListener('pointerup', evento => {
    if (evento.pointerType !== 'touch' || !toqueFechar) return;
    const distancia = Math.hypot(evento.clientX - toqueFechar.x, evento.clientY - toqueFechar.y);
    if (distancia < 10 && fechar.contains(document.elementFromPoint(evento.clientX, evento.clientY))) {
      esperaFechar = setTimeout(controle.fechar, 75);
    }
    toqueFechar = null;
  });
  fechar.addEventListener('pointercancel', () => { toqueFechar = null; });
  modal.addEventListener('close', () => clearTimeout(esperaFechar));
  modal.querySelector('[data-anterior]').addEventListener('click', () => ir(atual - 1));
  modal.querySelector('[data-proxima]').addEventListener('click', () => ir(atual + 1));
  modal.addEventListener('keydown', evento => {
    if (evento.key === 'ArrowRight') ir(atual + 1);
    else if (evento.key === 'ArrowLeft') ir(atual - 1);
    else return;
    evento.preventDefault();
  });
  img.addEventListener('pointerdown', evento => {
    inicial = { x: evento.clientX, y: evento.clientY };
    img.setPointerCapture(evento.pointerId);
  });
  img.addEventListener('pointerup', evento => {
    if (!inicial) return;
    const x = evento.clientX - inicial.x;
    const y = evento.clientY - inicial.y;
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) ir(atual + (x < 0 ? 1 : -1));
    inicial = null;
  });
  img.addEventListener('pointercancel', () => { inicial = null; });
  img.draggable = false;
}

function carrossel() {
  const faixa = document.querySelector('.depoimentos');
  const lista = faixa.querySelector('.relatos');
  const controles = faixa.querySelector('.relatos-controles');
  const voltar = controles.querySelector('[data-voltar]');
  const avancar = controles.querySelector('[data-avancar]');
  const itens = [...lista.children];
  const limite = () => lista.scrollWidth - lista.clientWidth;
  let inicio;
  let arrastando = false;

  function status() {
    voltar.disabled = lista.scrollLeft <= 2;
    avancar.disabled = lista.scrollLeft >= limite() - 2;
  }
  function mover(direcao) {
    const pontos = [...new Set(itens.map(item => Math.min(limite(), item.offsetLeft - itens[0].offsetLeft)))];
    const fim = direcao < 0
      ? pontos.filter(ponto => ponto < lista.scrollLeft - 3).at(-1) ?? 0
      : pontos.find(ponto => ponto > lista.scrollLeft + 3) ?? limite();
    lista.scrollTo({ left: fim, behavior: reduzir.matches ? 'instant' : 'smooth' });
  }

  controles.hidden = false;
  voltar.addEventListener('click', () => mover(-1));
  avancar.addEventListener('click', () => mover(1));
  lista.addEventListener('scroll', status, { passive: true });
  lista.addEventListener('keydown', evento => {
    if (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft') return;
    evento.preventDefault();
    mover(evento.key === 'ArrowRight' ? 1 : -1);
  });
  lista.addEventListener('pointerdown', evento => {
    if (evento.pointerType !== 'mouse' || evento.button !== 0) return;
    inicio = { x: evento.clientX, posicao: lista.scrollLeft };
  });
  lista.addEventListener('pointermove', evento => {
    if (!inicio || !evento.buttons) return;
    const deslocamento = evento.clientX - inicio.x;
    if (!arrastando && Math.abs(deslocamento) < 6) return;
    if (!arrastando) {
      lista.setPointerCapture(evento.pointerId);
      lista.classList.add('relatos-arraste');
      arrastando = true;
    }
    lista.scrollLeft = inicio.posicao - deslocamento;
  });
  function soltar() {
    lista.classList.remove('relatos-arraste');
    inicio = null;
    arrastando = false;
    status();
  }
  lista.addEventListener('pointerup', soltar);
  lista.addEventListener('pointercancel', soltar);
  new ResizeObserver(status).observe(lista);
  status();
}

function perguntas() {
  document.querySelectorAll('.faq details').forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    setTimeout(() => {
      if (item.open && item.getBoundingClientRect().bottom > window.innerHeight) {
        item.scrollIntoView({ block: 'nearest', behavior: reduzir.matches ? 'instant' : 'smooth' });
      }
    }, reduzir.matches ? 0 : 300);
  }));
}

function mapas() {
  document.querySelectorAll('[data-mapa]').forEach(mapa => {
    const botao = mapa.querySelector('[data-carregar-mapa]');
    mapa.hidden = false;
    botao.addEventListener('click', () => {
      const quadro = document.createElement('iframe');
      quadro.title = 'Localização do Sítio Olinda no Google Maps';
      quadro.referrerPolicy = 'strict-origin-when-cross-origin';
      quadro.src = mapa.dataset.mapa;
      quadro.allowFullscreen = true;
      mapa.replaceChildren(quadro);
      quadro.focus();
    }, { once: true });
  });
}

menu();
formulario();
perguntas();
mapas();
document.querySelector('[data-ano]').textContent = new Date().getFullYear();
const hero = document.querySelector('.hero');
if (hero) {
  trocarFotos(hero);
  virarFotos();
  contar();
  ampliar();
  carrossel();
}
