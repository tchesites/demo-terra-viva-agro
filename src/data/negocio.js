// Dados da loja fictícia. Para reaproveitar o template em outro cliente,
// troque este arquivo, as categorias e o catálogo inicial.

export const negocio = {
  nome: 'Terra Viva',
  nomeCompleto: 'Terra Viva Agropecuária',
  tagline: 'Tudo pro campo, do plantio ao trato.',
  desde: 1998,
  whatsappDigits: '555196583098',
  whatsappDisplay: '(51) 9658-3098',
  email: 'contato@terravivaagro.com.br',
  endereco: 'Av. das Acácias, 1240 — Centro',
  cidade: 'Montenegro/RS',
  cep: '95700-000',
  mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Montenegro%2C+RS',
  horarios: [
    { dias: 'Segunda a sexta', horas: '8h às 18h' },
    { dias: 'Sábado', horas: '8h às 12h' },
  ],
  entrega: 'Entrega em Montenegro e região.',
  pagamento: 'Pix, dinheiro, débito e crédito.',
  instagram: 'https://www.instagram.com/',
};

export const linkWhatsApp = (mensagem) =>
  `https://wa.me/${negocio.whatsappDigits}?text=${encodeURIComponent(mensagem)}`;

export const linkProduto = (nome) => linkWhatsApp(`Olá, quero comprar ${nome}`);
