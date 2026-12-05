// Modo demonstração: o catálogo e o painel usam o localStorage do navegador.
// Serve pra testar o fluxo sem criar conta no Supabase — os dados não são
// compartilhados entre dispositivos.

import { produtos as seed } from '../data/produtos.js';

const CHAVE_PRODUTOS = 'terra-viva:produtos:v1';
const CHAVE_SESSAO = 'terra-viva:sessao:v1';

export const credenciaisDemo = {
  email: 'demo@terravivaagro.com.br',
  senha: 'campo123',
};

const copiarSeed = () => JSON.parse(JSON.stringify(seed));

export function lerDemo() {
  if (typeof localStorage === 'undefined') return copiarSeed();
  try {
    const bruto = localStorage.getItem(CHAVE_PRODUTOS);
    if (bruto) return JSON.parse(bruto);
  } catch {
    // localStorage indisponível ou JSON inválido: volta pro seed.
  }
  return copiarSeed();
}

export function gravarDemo(produtos) {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos));
}

export function resetarDemo() {
  localStorage.removeItem(CHAVE_PRODUTOS);
}

export function lerSessaoDemo() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const bruto = localStorage.getItem(CHAVE_SESSAO);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

export function gravarSessaoDemo(email) {
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ email, em: new Date().toISOString() }));
}

export function limparSessaoDemo() {
  localStorage.removeItem(CHAVE_SESSAO);
}
