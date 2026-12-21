export const site = {
  nome: 'Sítio Olinda',
  origem: 'https://sitioolinda.vercel.app',
  endereco: 'Rua Nações Unidas, 407, Benevides, PA, CEP 68795-000',
  telefone: '(91) 98404-5775',
  ligacao: 'tel:+5591984045775',
  whatsapp: 'https://wa.me/5591984045775',
  instagram: 'https://www.instagram.com/sitio.olinda',
  perfil: '@sitio.olinda',
  maps: 'https://www.google.com/maps/place/S%C3%ADtio+Olinda+-+ESPA%C3%87O+PARA+EVENTOS/@-1.3661955,-48.2460207,17z/data=!3m1!4b1!4m6!3m5!1s0x92a4590034155291:0x5cac48ac18863f7e!8m2!3d-1.3662009!4d-48.2434458!16s%2Fg%2F11m67_nvj_?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
  mapaIncorporado: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.6841287691313!2d-48.243445799999996!3d-1.3662009!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x92a4590034155291%3A0x5cac48ac18863f7e!2sS%C3%ADtio%20Olinda%20-%20ESPA%C3%87O%20PARA%20EVENTOS!5e0!3m2!1spt-BR!2sbr!4v1797831503548!5m2!1spt-BR!2sbr',
  nota: '5,0',
  totalAvaliacoes: '5',
};

export const destinos = [
  ['Início', '/'],
  ['Conheça o sítio', '/conheca-o-sitio/'],
  ['Eventos', '/#eventos'],
  ['Galeria', '/#galeria'],
  ['Depoimentos', '/#depoimentos'],
  ['Contato', '/contato/'],
];

export const cenas = ['caminho', 'varanda', 'festa', 'entardecer'];

/** @type {Record<string, {alt: string, foco: string, largura: number, altura: number}>} */
export const fotos = {
  entrada: { alt: 'Portão do sítio com flores vermelhas sobre o caminho de entrada', foco: '50% 46%', largura: 470, altura: 830 },
  jardim: { alt: 'Canteiro com flores e vasos acompanhando o muro do jardim', foco: '38% 55%', largura: 457, altura: 832 },
  'piscina-dia': { alt: 'Piscina azul ao lado do deck, com árvores ao fundo', foco: '50% 68%', largura: 460, altura: 823 },
  luzes: { alt: 'Cadeiras no gramado sob cordões de luz à noite', foco: '50% 50%', largura: 468, altura: 277 },
  gramado: { alt: 'Fileiras de cadeiras entre arranjos claros no gramado', foco: '50% 47%', largura: 468, altura: 275 },
  porta: { alt: 'Arranjo de flores suspenso sobre portas brancas', foco: '50% 33%', largura: 231, altura: 271 },
  petiscos: { alt: 'Bandejas redondas com porções individuais em uma montagem', foco: '50% 53%', largura: 458, altura: 836 },
  frutas: { alt: 'Frutas e um favo de mel sobre a mesa', foco: '50% 55%', largura: 460, altura: 820 },
  arco: { alt: 'Arco florido no caminho para a varanda', foco: '50% 53%', largura: 458, altura: 831 },
  flores: { alt: 'Flores alaranjadas sobre portas brancas', foco: '47% 38%', largura: 356, altura: 624 },
  deck: { alt: 'Deck de madeira ao lado da piscina sob um ombrelone', foco: '45% 63%', largura: 462, altura: 826 },
  festa: { alt: 'Mesa de bolo sob flores rosadas e luminárias na varanda', foco: '50% 53%', largura: 960, altura: 540 },
  mesa: { alt: 'Mesa posta com arranjo de flores e guardanapos terracota', foco: '50% 51%', largura: 607, altura: 798 },
  assinatura: { alt: 'Livros com fitas sobre uma mesa de madeira alaranjada', foco: '55% 62%', largura: 602, altura: 803 },
  'jardim-cerimonia': { alt: 'Cadeiras no gramado ao lado da estrutura clara da cerimônia', foco: '58% 66%', largura: 447, altura: 795 },
  caminho: { alt: 'Caminho de jardim entre flores brancas e um cesto suspenso', foco: '50% 50%', largura: 450, altura: 800 },
  varanda: { alt: 'Mesas sob as flores suspensas da varanda voltada para o jardim', foco: '50% 50%', largura: 450, altura: 800 },
  louca: { alt: 'Pilhas de pratos brancos e guardanapos em uma mesa de apoio', foco: '50% 52%', largura: 456, altura: 820 },
  jantar: { alt: 'Mesa comprida iluminada na área coberta à noite', foco: '50% 57%', largura: 467, altura: 823 },
};

export const galeria = [
  'entrada', 'assinatura', 'mesa', 'flores',
  'piscina-dia', 'petiscos', 'luzes', 'arco',
  'jardim', 'porta', 'frutas', 'deck',
  'gramado', 'louca', 'jantar', 'jardim-cerimonia',
];

export const eventos = [
  ['caminho', 'Casamentos', 'Um caminho entre flores até a cerimônia no jardim. Depois, as mesas podem ficar na varanda.'],
  ['mesa', 'Aniversários', 'Uma mesa comprida deixa todo mundo perto na hora de cantar parabéns.'],
  ['festa', 'Festas infantis', 'O gramado dá espaço para brincar e a área coberta pode receber a mesa do bolo.'],
  ['jantar', 'Confraternizações', 'Dá para reunir a turma em volta da mesa e aproveitar a conversa até depois do jantar.'],
];

export const ambientes = [
  ['jardim-cerimonia', 'Jardim', 'No gramado, as cadeiras podem formar um corredor para a cerimônia.'],
  ['varanda', 'Área coberta', 'As laterais abertas deixam o jardim à vista de quem está à mesa.'],
  ['deck', 'Piscina', 'Quer incluir a piscina na festa? Consulte as condições de uso para a sua data.'],
  ['entrada', 'Entrada', 'O portão florido dá passagem ao caminho que leva até a varanda.'],
];

export const relatos = [
  ['Cássia Pereira', 'Local incrível. Realizaram o casamento de dois amigos meus e foi tudo maravilhoso! A Carina é sensacional.'],
  ['Helio Andrade', 'Excelente atendimento, lugar confortável'],
  ['André Vidal', 'Local muito agradável'],
];

export const rotas = [
  { caminho: '/', pagina: 'inicio', titulo: 'Sítio Olinda | Espaço para eventos em Benevides, PA', descricao: 'Conheça o jardim, a varanda e a piscina do Sítio Olinda em Benevides. Consulte uma data para casamento, aniversário ou confraternização.' },
  { caminho: '/conheca-o-sitio/', pagina: 'sitio', titulo: 'Conheça o Sítio Olinda em Benevides, PA', descricao: 'Veja o caminho da entrada ao jardim e à área coberta do Sítio Olinda e combine uma visita em Benevides.' },
  { caminho: '/contato/', pagina: 'contato', titulo: 'Orçamentos e visitas | Sítio Olinda', descricao: 'Peça um orçamento pelo WhatsApp ou veja como chegar ao Sítio Olinda na Rua Nações Unidas, 407, em Benevides.' },
  { caminho: '/politica-de-privacidade/', pagina: 'privacidade', titulo: 'Política de Privacidade | Sítio Olinda', descricao: 'Entenda como seus dados são usados no formulário, no WhatsApp e nos serviços externos do site do Sítio Olinda.' },
];
