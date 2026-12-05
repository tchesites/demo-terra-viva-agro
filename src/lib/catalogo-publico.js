// Leitura pública do catálogo. Em produção usa a API REST do Supabase
// (somente produtos disponíveis, garantido pela RLS); no modo demo lê o
// localStorage para refletir o que foi alterado no painel deste navegador.

import { modoDemo, supabaseUrl, supabaseKey, LOJA } from './config.js';
import { lerDemo } from './demo.js';

export const normalizarProduto = (produto) => ({
  ...produto,
  preco: Number(produto.preco) || 0,
  ordem: Number(produto.ordem) || 0,
  destaque: Boolean(produto.destaque),
  disponivel: Boolean(produto.disponivel),
});

const ordenar = (a, b) =>
  a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR');

export async function listarProdutosPublicos() {
  if (modoDemo) {
    return lerDemo()
      .map(normalizarProduto)
      .filter((produto) => produto.disponivel)
      .sort(ordenar);
  }

  const params = new URLSearchParams({
    loja: `eq.${LOJA}`,
    disponivel: 'eq.true',
    select: '*',
    order: 'ordem.asc,nome.asc',
  });

  const resposta = await fetch(`${supabaseUrl}/rest/v1/produtos?${params}`, {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    },
  });

  if (!resposta.ok) {
    throw new Error(`Falha ao carregar o catálogo (${resposta.status})`);
  }

  const dados = await resposta.json();
  return dados.map(normalizarProduto).sort(ordenar);
}
