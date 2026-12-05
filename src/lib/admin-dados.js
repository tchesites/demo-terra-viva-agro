// Operações do painel. Em produção fala com o Supabase (auth + tabela
// `produtos` + bucket `produtos`); no modo demo usa o localStorage.

import { createClient } from '@supabase/supabase-js';
import { modoDemo, supabaseUrl, supabaseKey, LOJA } from './config.js';
import {
  lerDemo,
  gravarDemo,
  resetarDemo,
  credenciaisDemo,
  lerSessaoDemo,
  gravarSessaoDemo,
  limparSessaoDemo,
} from './demo.js';

export { modoDemo, credenciaisDemo, resetarDemo };

let cliente = null;

const getCliente = () => {
  if (!cliente) {
    cliente = createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return cliente;
};

const normalizar = (produto) => ({
  ...produto,
  preco: Number(produto.preco) || 0,
  ordem: Number(produto.ordem) || 0,
  destaque: Boolean(produto.destaque),
  disponivel: Boolean(produto.disponivel),
});

const ordenar = (a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR');

const traduzirErroAuth = (mensagem = '') => {
  const texto = mensagem.toLowerCase();
  if (texto.includes('invalid login credentials')) return 'E-mail ou senha incorretos.';
  if (texto.includes('email not confirmed')) {
    return 'O e-mail ainda não foi confirmado. Confirme no Supabase ou crie o usuário já confirmado.';
  }
  if (texto.includes('failed to fetch') || texto.includes('network')) {
    return 'Não foi possível conectar. Confira a internet e a URL do Supabase.';
  }
  return mensagem || 'Não foi possível entrar. Tente de novo.';
};

const traduzirErroBanco = (mensagem = '') => {
  const texto = mensagem.toLowerCase();
  if (texto.includes('relation') && texto.includes('does not exist')) {
    return 'A tabela de produtos não existe. Rode o SQL de configuração no Supabase.';
  }
  if (texto.includes('row-level security') || texto.includes('permission denied')) {
    return 'Sem permissão para alterar os produtos. Confira as políticas de RLS e o e-mail do administrador.';
  }
  if (texto.includes('duplicate key')) {
    return 'Já existe um produto com esse identificador (slug).';
  }
  if (texto.includes('bucket')) {
    return 'O bucket de imagens não foi encontrado. Rode o SQL de configuração do Storage.';
  }
  return mensagem || 'Não foi possível concluir a operação.';
};

export async function sessaoAtual() {
  if (modoDemo) return lerSessaoDemo();
  const { data, error } = await getCliente().auth.getSession();
  if (error) throw new Error(traduzirErroAuth(error.message));
  return data.session;
}

export async function entrar(email, senha) {
  if (modoDemo) {
    const emailNormalizado = email.trim().toLowerCase();
    if (emailNormalizado !== credenciaisDemo.email || senha !== credenciaisDemo.senha) {
      throw new Error('E-mail ou senha incorretos. Use as credenciais do modo demonstração.');
    }
    gravarSessaoDemo(credenciaisDemo.email);
    return { email: credenciaisDemo.email };
  }

  const { data, error } = await getCliente().auth.signInWithPassword({
    email: email.trim(),
    password: senha,
  });

  if (error) throw new Error(traduzirErroAuth(error.message));
  return data.session;
}

export async function sair() {
  if (modoDemo) {
    limparSessaoDemo();
    return;
  }
  const { error } = await getCliente().auth.signOut();
  if (error) throw new Error(traduzirErroAuth(error.message));
}

export async function listarProdutosAdmin() {
  if (modoDemo) {
    return lerDemo().map(normalizar).sort(ordenar);
  }

  const { data, error } = await getCliente()
    .from('produtos')
    .select('*')
    .eq('loja', LOJA)
    .order('ordem', { ascending: true })
    .order('nome', { ascending: true });

  if (error) throw new Error(traduzirErroBanco(error.message));
  return (data ?? []).map(normalizar);
}

export async function salvarProduto(produto) {
  const payload = {
    loja: LOJA,
    slug: produto.slug,
    nome: produto.nome.trim(),
    marca: (produto.marca ?? '').trim(),
    categoria: produto.categoria,
    descricao: (produto.descricao ?? '').trim(),
    preco: Number(produto.preco),
    unidade: (produto.unidade ?? '').trim(),
    imagem: produto.imagem ?? '',
    destaque: Boolean(produto.destaque),
    disponivel: Boolean(produto.disponivel),
    ordem: Number(produto.ordem) || 0,
  };

  if (!Number.isFinite(payload.preco) || payload.preco < 0) {
    throw new Error('Informe um preço válido, maior ou igual a zero.');
  }

  if (modoDemo) {
    const lista = lerDemo();
    const indice = lista.findIndex((item) => item.id === produto.id);

    if (indice >= 0) {
      lista[indice] = { ...lista[indice], ...payload };
      gravarDemo(lista);
      return lista[indice];
    }

    const novo = { ...payload, id: `demo-${Date.now().toString(36)}` };
    lista.push(novo);
    gravarDemo(lista);
    return novo;
  }

  const supabase = getCliente();

  if (produto.id) {
    const { data, error } = await supabase
      .from('produtos')
      .update({ ...payload, atualizado_em: new Date().toISOString() })
      .eq('id', produto.id)
      .eq('loja', LOJA)
      .select()
      .single();

    if (error) throw new Error(traduzirErroBanco(error.message));
    return data;
  }

  const { data, error } = await supabase.from('produtos').insert(payload).select().single();
  if (error) throw new Error(traduzirErroBanco(error.message));
  return data;
}

export async function excluirProduto(id) {
  if (modoDemo) {
    gravarDemo(lerDemo().filter((produto) => produto.id !== id));
    return;
  }

  const { error } = await getCliente().from('produtos').delete().eq('id', id).eq('loja', LOJA);
  if (error) throw new Error(traduzirErroBanco(error.message));
}

async function comprimirParaDataUrl(arquivo) {
  if (!arquivo.type.startsWith('image/')) {
    throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
  }

  const bitmap = await createImageBitmap(arquivo);
  const limite = 1200;
  const escala = Math.min(1, limite / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);

  const contexto = canvas.getContext('2d');
  contexto.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  return canvas.toDataURL('image/webp', 0.78);
}

export async function enviarImagem(arquivo, slug) {
  if (!arquivo) return '';

  if (modoDemo) {
    const dataUrl = await comprimirParaDataUrl(arquivo);
    if (dataUrl.length > 1_500_000) {
      throw new Error('A imagem ficou grande demais para o modo demonstração. Use uma foto menor.');
    }
    return dataUrl;
  }

  const extensao =
    (arquivo.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const caminho = `${LOJA}/${slug || 'produto'}-${Date.now()}.${extensao}`;

  const supabase = getCliente();
  const { error } = await supabase.storage.from('produtos').upload(caminho, arquivo, {
    cacheControl: '3600',
    upsert: false,
    contentType: arquivo.type,
  });

  if (error) throw new Error(`Falha no upload da imagem: ${traduzirErroBanco(error.message)}`);

  const { data } = supabase.storage.from('produtos').getPublicUrl(caminho);
  return data.publicUrl;
}
