export const categorias = [
  {
    slug: 'nutricao-animal',
    nome: 'Nutrição animal',
    resumo: 'Ração, sal mineral e suplementos pra criar bem.',
    icone: 'saco',
    tom: 'verde',
  },
  {
    slug: 'saude-animal',
    nome: 'Saúde animal',
    resumo: 'Vermífugo, higiene e cuidado pro rebanho.',
    icone: 'coracao',
    tom: 'terra',
  },
  {
    slug: 'sementes-mudas',
    nome: 'Sementes e mudas',
    resumo: 'Pastagem, hortaliças e mudas pro plantio.',
    icone: 'broto',
    tom: 'oliva',
  },
  {
    slug: 'ferramentas',
    nome: 'Ferramentas',
    resumo: 'Enxada, botina e o que aguenta o dia inteiro.',
    icone: 'ferramenta',
    tom: 'amarelo',
  },
  {
    slug: 'jardim-horta',
    nome: 'Jardim e horta',
    resumo: 'Terra, pulverizador e cuidado pra tua horta.',
    icone: 'regador',
    tom: 'agua',
  },
  {
    slug: 'casa-campo',
    nome: 'Casa e campo',
    resumo: 'Corda, luva e utilidades pra lida e pro galpão.',
    icone: 'casa',
    tom: 'marrom',
  },
];

export const categoriaPorSlug = (slug) => categorias.find((c) => c.slug === slug);
