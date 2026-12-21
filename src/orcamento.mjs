import { site } from './site.mjs';

export const tipos = ['Casamento', 'Aniversário', 'Festa infantil', 'Confraternização', 'Outro evento'];
export const mensagemVisita = 'Oi! Gostaria de conhecer o Sítio Olinda.\n\nQuais horários vocês têm para uma visita?';
export const mensagemDireta = 'Oi! Vi o site do Sítio Olinda e queria saber como funciona a locação para eventos.';

const calendarioLocal = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Belem',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** @param {string} mensagem */
export function linkWhatsApp(mensagem) {
  return `${site.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export function hojeEmBelem(agora = new Date()) {
  return calendarioLocal.format(agora);
}

/** @param {string} texto */
export function dataISO(texto) {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) return null;
  const [, dia, mes, ano] = partes;
  const iso = `${ano}-${mes}-${dia}`;
  const data = new Date(`${iso}T00:00:00.000Z`);
  return Number.isFinite(data.getTime()) && data.toISOString().startsWith(iso) ? iso : null;
}

/** @typedef {{nome: string, tipo: string, data: string, convidados: string, semData: boolean, semConvidados: boolean}} Pedido */

/** @param {Pedido} pedido */
export function errosDoPedido(pedido, hoje = hojeEmBelem()) {
  /** @type {Partial<Record<'nome' | 'tipo' | 'data' | 'convidados', string>>} */
  const erros = {};
  if (!pedido.nome.trim()) erros.nome = 'Digite seu nome.';
  if (!tipos.includes(pedido.tipo)) erros.tipo = 'Escolha o tipo de evento.';
  const iso = dataISO(pedido.data);
  if (!pedido.semData && (!iso || iso < hoje)) {
    erros.data = 'Informe uma data válida a partir de hoje ou marque que ainda não decidiu.';
  }
  if (!pedido.semConvidados && !/^0*[1-9]\d*$/.test(pedido.convidados.trim())) {
    erros.convidados = 'Informe a quantidade de convidados ou marque que ainda não sabe.';
  }
  return erros;
}

/** @param {Pedido} pedido */
export function mensagemOrcamento(pedido) {
  const data = pedido.semData ? 'Ainda não definida' : pedido.data.trim();
  const convidados = pedido.semConvidados ? 'Ainda não sei' : pedido.convidados.trim().replace(/^0+/, '');
  const pergunta = pedido.semData ? 'Como funciona a locação?' : 'Vocês têm disponibilidade para esse dia?';
  return [
    `Oi! Meu nome é ${pedido.nome.trim()}. Gostaria de pedir um orçamento para o Sítio Olinda.`,
    `Evento: ${pedido.tipo}\nData: ${data}\nConvidados: ${convidados}`,
    pergunta,
  ].join('\n\n');
}
