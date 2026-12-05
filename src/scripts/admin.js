// Painel da loja: login, lista, cadastro/edição, upload e disponibilidade.
// A mesma interface roda no Supabase e no modo demonstração (localStorage).

import {
  modoDemo,
  resetarDemo,
  sessaoAtual,
  entrar,
  sair,
  listarProdutosAdmin,
  salvarProduto,
  excluirProduto,
  enviarImagem,
} from '../lib/admin-dados.js';
import { categorias } from '../data/categorias.js';
import { url } from '../utils/url.js';

const views = [...document.querySelectorAll('[data-view]')];
const formLogin = document.querySelector('[data-form-login]');
const erroLogin = document.querySelector('[data-login-erro]');
const botaoLogin = document.querySelector('[data-login-botao]');
const usuario = document.querySelector('[data-usuario]');
const botaoSair = document.querySelector('[data-sair]');

const tabela = document.querySelector('[data-tabela]');
const linhas = document.querySelector('[data-linhas]');
const vazio = document.querySelector('[data-vazio]');
const resumo = document.querySelector('[data-resumo]');
const inputBusca = document.querySelector('[data-busca]');
const filtroCategoria = document.querySelector('[data-filtro-categoria]');
const botaoAtualizar = document.querySelector('[data-atualizar]');

const modal = document.querySelector('[data-modal]');
const formProduto = document.querySelector('[data-form-produto]');
const modalTitulo = document.querySelector('[data-modal-titulo]');
const botaoSalvar = document.querySelector('[data-salvar]');
const erroForm = document.querySelector('[data-form-erro]');
const campoId = document.querySelector('[data-id]');
const campoPreco = document.querySelector('#produto-preco');
const campoImagem = document.querySelector('[data-imagem]');
const previa = document.querySelector('[data-previa]');
const botaoRemoverImagem = document.querySelector('[data-remover-imagem]');
const toast = document.querySelector('[data-toast]');

const SVG_LAPIS =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 20 4-1 11-11-3-3L5 16l-1 4Z"/><path d="m14 6 4 4"/></svg>';
const SVG_LIXEIRA =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 14h10l1-14"/><path d="M10 11v6M14 11v6"/></svg>';
const SVG_ETIQUETA =
  '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12 12 20 3 11V3h8l9 9Z"/><circle cx="7.5" cy="7.5" r="1.2"/></svg>';

const estado = {
  produtos: [],
  busca: '',
  categoria: 'todos',
  editando: null,
  imagemAtual: '',
  arquivoNovo: null,
  urlPreview: null,
  salvando: false,
};

const textoOriginalEntrar = botaoLogin?.innerHTML ?? 'Entrar';
const textoOriginalSalvar = botaoSalvar?.innerHTML ?? 'Salvar produto';

const escapar = (valor = '') =>
  String(valor).replace(
    /[&<>"']/g,
    (caractere) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[caractere],
  );

const formatarPreco = (valor) =>
  Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const resolverImagem = (imagem) => {
  if (!imagem) return url('/produtos/sem-foto.svg');
  if (/^(https?:\/\/|data:image\/)/.test(imagem)) return imagem;
  if (imagem.startsWith('/')) return url(imagem);
  return url(`/produtos/${imagem}`);
};

const semAcento = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const slugify = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const parsePreco = (valor) => {
  const texto = String(valor ?? '')
    .trim()
    .replace(/\s/g, '')
    .replace('R$', '');

  if (!texto) return NaN;
  if (texto.includes(',')) return Number(texto.replace(/\./g, '').replace(',', '.'));
  return Number(texto);
};

const emailDaSessao = (sessao) => sessao?.user?.email ?? sessao?.email ?? '';

const mostrarView = (nome) => {
  views.forEach((view) => {
    view.hidden = view.dataset.view !== nome;
  });
};

const mostrarToast = (mensagem, erro = false) => {
  if (!toast) return;
  toast.textContent = mensagem;
  toast.classList.toggle('adm-toast--erro', erro);
  toast.hidden = false;
  clearTimeout(mostrarToast.timer);
  mostrarToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 4200);
};

const mostrarErroLogin = (mensagem) => {
  if (!erroLogin) return;
  erroLogin.textContent = mensagem;
  erroLogin.hidden = !mensagem;
};

const mostrarErroForm = (mensagem) => {
  if (!erroForm) return;
  erroForm.textContent = mensagem;
  erroForm.hidden = !mensagem;
};

const atualizarResumo = () => {
  if (!resumo) return;
  const total = estado.produtos.length;
  const disponiveis = estado.produtos.filter((produto) => produto.disponivel).length;
  const indisponiveis = total - disponiveis;

  if (!total) {
    resumo.textContent = 'Nenhum produto cadastrado ainda.';
    return;
  }

  resumo.textContent = `${total} ${total === 1 ? 'produto' : 'produtos'} · ${disponiveis} ${
    disponiveis === 1 ? 'disponível' : 'disponíveis'
  } · ${indisponiveis} ${indisponiveis === 1 ? 'indisponível' : 'indisponíveis'}`;
};

const linhaProduto = (produto) => {
  const id = escapar(produto.id);
  const nome = escapar(produto.nome);
  const marca = escapar(produto.marca || 'Sem marca');
  const categoria =
    categorias.find((item) => item.slug === produto.categoria)?.nome ?? produto.categoria;
  const imagem = escapar(resolverImagem(produto.imagem));
  const status = produto.disponivel ? 'Disponível' : 'Indisponível';
  const acaoStatus = produto.disponivel
    ? 'Marcar como indisponível'
    : 'Marcar como disponível';

  return `<div class="adm-linha" data-id="${id}">
    <div class="adm-produto">
      <img src="${imagem}" alt="" width="58" height="44" loading="lazy" />
      <div>
        <strong>${nome}</strong>
        <span>${marca}</span>
      </div>
    </div>
    <span class="adm-categoria">${escapar(categoria)}</span>
    <span class="adm-preco">${formatarPreco(produto.preco)}</span>
    <button class="adm-status ${produto.disponivel ? '' : 'is-off'}" type="button" data-acao="status" data-id="${id}" aria-label="${acaoStatus} ${nome}" title="${acaoStatus}">
      ${status}
    </button>
    <div class="adm-acoes">
      <button class="adm-icone" type="button" data-acao="editar" data-id="${id}" aria-label="Editar ${nome}" title="Editar">
        ${SVG_LAPIS}
      </button>
      <button class="adm-icone adm-icone--perigo" type="button" data-acao="excluir" data-id="${id}" aria-label="Excluir ${nome}" title="Excluir">
        ${SVG_LIXEIRA}
      </button>
    </div>
  </div>`;
};

const renderLista = () => {
  const termo = semAcento(estado.busca);

  const lista = estado.produtos.filter((produto) => {
    const combinaCategoria =
      estado.categoria === 'todos' || produto.categoria === estado.categoria;
    const combinaBusca =
      !termo || semAcento(`${produto.nome} ${produto.marca ?? ''}`).includes(termo);
    return combinaCategoria && combinaBusca;
  });

  if (linhas) linhas.innerHTML = lista.map(linhaProduto).join('');

  if (tabela) tabela.hidden = lista.length === 0;
  if (vazio) {
    vazio.hidden = lista.length > 0;
    const titulo = vazio.querySelector('h3');
    const texto = vazio.querySelector('p');
    if (estado.produtos.length === 0) {
      if (titulo) titulo.textContent = 'Nenhum produto cadastrado.';
      if (texto) texto.textContent = 'Cadastre o primeiro produto pra ele aparecer no catálogo.';
    } else {
      if (titulo) titulo.textContent = 'Nenhum produto encontrado.';
      if (texto) texto.textContent = 'Tente outra busca ou remova o filtro de categoria.';
    }
  }

  atualizarResumo();
};

const carregar = async () => {
  if (resumo) resumo.textContent = 'Carregando produtos…';
  try {
    estado.produtos = await listarProdutosAdmin();
    renderLista();
  } catch (erro) {
    if (resumo) resumo.textContent = 'Não foi possível carregar os produtos.';
    mostrarToast(erro.message ?? 'Erro ao carregar os produtos.', true);
  }
};

const revogarPreview = () => {
  if (estado.urlPreview) {
    URL.revokeObjectURL(estado.urlPreview);
    estado.urlPreview = null;
  }
};

const atualizarPrevia = () => {
  if (!previa) return;

  const fonte = estado.urlPreview || (estado.imagemAtual ? resolverImagem(estado.imagemAtual) : '');

  if (fonte) {
    previa.innerHTML = `<img src="${escapar(fonte)}" alt="Prévia da foto do produto" />`;
  } else {
    previa.innerHTML = `${SVG_ETIQUETA}<span>Sem foto</span>`;
  }

  if (botaoRemoverImagem) {
    botaoRemoverImagem.hidden = !fonte;
  }
};

const abrirFormulario = (produto = null) => {
  if (!formProduto || !modal) return;

  estado.editando = produto;
  estado.imagemAtual = produto?.imagem ?? '';
  estado.arquivoNovo = null;
  revogarPreview();

  formProduto.reset();
  if (campoId) campoId.value = produto?.id ?? '';
  formProduto.elements.nome.value = produto?.nome ?? '';
  formProduto.elements.marca.value = produto?.marca ?? '';
  formProduto.elements.categoria.value = produto?.categoria ?? categorias[0]?.slug ?? '';
  formProduto.elements.unidade.value = produto?.unidade ?? '';
  formProduto.elements.descricao.value = produto?.descricao ?? '';
  formProduto.elements.disponivel.checked = produto?.disponivel ?? true;
  formProduto.elements.destaque.checked = produto?.destaque ?? false;

  if (campoPreco) {
    campoPreco.value = produto
      ? Number(produto.preco).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '';
  }

  if (campoImagem) campoImagem.value = '';
  mostrarErroForm('');
  atualizarPrevia();

  if (modalTitulo) {
    modalTitulo.textContent = produto ? 'Editar produto' : 'Novo produto';
  }
  if (botaoSalvar) {
    botaoSalvar.textContent = produto ? 'Salvar alterações' : 'Salvar produto';
  }

  modal.showModal();
  requestAnimationFrame(() => formProduto.elements.nome.focus());
};

const fecharFormulario = () => {
  if (!modal) return;
  if (modal.open) modal.close();
  revogarPreview();
};

const limparFormulario = () => {
  if (!formProduto) return;
  formProduto.reset();
  estado.editando = null;
  estado.imagemAtual = '';
  estado.arquivoNovo = null;
  revogarPreview();
  mostrarErroForm('');
  atualizarPrevia();
  if (campoImagem) campoImagem.value = '';
};

const erroNaLista = (mensagem) => {
  mostrarToast(mensagem, true);
};

const alternarStatus = async (produto) => {
  try {
    const salvo = await salvarProduto({ ...produto, disponivel: !produto.disponivel });
    const indice = estado.produtos.findIndex((item) => String(item.id) === String(produto.id));
    if (indice >= 0) estado.produtos[indice] = salvo;
    renderLista();
    mostrarToast(
      salvo.disponivel ? 'Produto marcado como disponível.' : 'Produto marcado como indisponível.',
    );
  } catch (erro) {
    erroNaLista(erro.message ?? 'Não foi possível alterar a disponibilidade.');
  }
};

const excluir = async (produto) => {
  const confirmou = window.confirm(
    `Excluir "${produto.nome}"?\n\nEssa ação não pode ser desfeita.`,
  );
  if (!confirmou) return;

  try {
    await excluirProduto(produto.id);
    estado.produtos = estado.produtos.filter((item) => String(item.id) !== String(produto.id));
    renderLista();
    mostrarToast('Produto excluído.');
  } catch (erro) {
    erroNaLista(erro.message ?? 'Não foi possível excluir o produto.');
  }
};

// ---------- Eventos da lista ----------
linhas?.addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (!botao) return;

  const produto = estado.produtos.find((item) => String(item.id) === botao.dataset.id);
  if (!produto) return;

  if (botao.dataset.acao === 'editar') abrirFormulario(produto);
  if (botao.dataset.acao === 'status') alternarStatus(produto);
  if (botao.dataset.acao === 'excluir') excluir(produto);
});

// ---------- Ferramentas ----------
inputBusca?.addEventListener('input', () => {
  estado.busca = inputBusca.value;
  renderLista();
});

filtroCategoria?.addEventListener('change', () => {
  estado.categoria = filtroCategoria.value;
  renderLista();
});

botaoAtualizar?.addEventListener('click', async () => {
  await carregar();
  mostrarToast('Lista atualizada.');
});

document.querySelectorAll('[data-abrir-form]').forEach((botao) => {
  botao.addEventListener('click', () => abrirFormulario(null));
});

document.querySelectorAll('[data-fechar-form]').forEach((botao) => {
  botao.addEventListener('click', fecharFormulario);
});

modal?.addEventListener('click', (evento) => {
  if (evento.target === modal) fecharFormulario();
});

modal?.addEventListener('close', revogarPreview);

// ---------- Upload ----------
campoImagem?.addEventListener('change', () => {
  const arquivo = campoImagem.files?.[0];
  if (!arquivo) return;

  if (!arquivo.type.startsWith('image/')) {
    mostrarErroForm('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
    campoImagem.value = '';
    return;
  }

  if (arquivo.size > 5 * 1024 * 1024) {
    mostrarErroForm('A imagem deve ter no máximo 5 MB.');
    campoImagem.value = '';
    return;
  }

  estado.arquivoNovo = arquivo;
  revogarPreview();
  estado.urlPreview = URL.createObjectURL(arquivo);
  mostrarErroForm('');
  atualizarPrevia();
});

botaoRemoverImagem?.addEventListener('click', () => {
  estado.arquivoNovo = null;
  estado.imagemAtual = '';
  if (campoImagem) campoImagem.value = '';
  revogarPreview();
  atualizarPrevia();
});

// ---------- Salvar produto ----------
formProduto?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  if (estado.salvando) return;

  const dados = new FormData(formProduto);
  const nome = String(dados.get('nome') ?? '').trim();
  const categoria = String(dados.get('categoria') ?? '');
  const preco = parsePreco(dados.get('preco'));

  if (!nome) {
    mostrarErroForm('Informe o nome do produto.');
    formProduto.elements.nome.focus();
    return;
  }

  if (!categoria) {
    mostrarErroForm('Escolha uma categoria.');
    return;
  }

  if (!Number.isFinite(preco) || preco < 0) {
    mostrarErroForm('Informe um preço válido, como 89,90.');
    campoPreco?.focus();
    return;
  }

  const editando = estado.produtos.find(
    (produto) => String(produto.id) === String(estado.editando?.id),
  );

  let slug = editando?.slug ?? slugify(nome);
  if (!slug) {
    mostrarErroForm('O nome precisa ter pelo menos uma letra ou número.');
    return;
  }

  if (!editando) {
    const usados = new Set(estado.produtos.map((produto) => produto.slug));
    const base = slug;
    let contador = 2;
    while (usados.has(slug)) {
      slug = `${base}-${contador}`;
      contador += 1;
    }
  }

  const ordem =
    editando?.ordem ??
    Math.max(0, ...estado.produtos.map((produto) => Number(produto.ordem) || 0)) + 1;

  estado.salvando = true;
  if (botaoSalvar) {
    botaoSalvar.disabled = true;
    botaoSalvar.textContent = 'Salvando…';
  }
  mostrarErroForm('');

  try {
    let imagem = estado.imagemAtual;
    if (estado.arquivoNovo) {
      imagem = await enviarImagem(estado.arquivoNovo, slug);
    }

    const salvo = await salvarProduto({
      id: editando?.id,
      slug,
      nome,
      marca: String(dados.get('marca') ?? ''),
      categoria,
      descricao: String(dados.get('descricao') ?? ''),
      preco,
      unidade: String(dados.get('unidade') ?? ''),
      imagem,
      destaque: dados.get('destaque') === 'on',
      disponivel: dados.get('disponivel') === 'on',
      ordem,
    });

    const indice = estado.produtos.findIndex((produto) => String(produto.id) === String(salvo.id));
    if (indice >= 0) estado.produtos[indice] = salvo;
    else estado.produtos.push(salvo);

    estado.produtos.sort(
      (a, b) => Number(a.ordem) - Number(b.ordem) || a.nome.localeCompare(b.nome, 'pt-BR'),
    );

    renderLista();
    fecharFormulario();
    limparFormulario();
    mostrarToast(editando ? 'Produto atualizado.' : 'Produto cadastrado.');
  } catch (erro) {
    mostrarErroForm(erro.message ?? 'Não foi possível salvar o produto.');
  } finally {
    estado.salvando = false;
    if (botaoSalvar) {
      botaoSalvar.disabled = false;
      botaoSalvar.innerHTML = textoOriginalSalvar;
    }
  }
});

// ---------- Login / logout ----------
formLogin?.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const email = formLogin.elements.email.value.trim();
  const senha = formLogin.elements.senha.value;

  if (!email || !senha) {
    mostrarErroLogin('Preencha e-mail e senha.');
    return;
  }

  mostrarErroLogin('');
  if (botaoLogin) {
    botaoLogin.disabled = true;
    botaoLogin.textContent = 'Entrando…';
  }

  try {
    const sessao = await entrar(email, senha);
    if (usuario) usuario.textContent = emailDaSessao(sessao);
    mostrarView('painel');
    await carregar();
  } catch (erro) {
    mostrarErroLogin(erro.message ?? 'Não foi possível entrar.');
  } finally {
    if (botaoLogin) {
      botaoLogin.disabled = false;
      botaoLogin.innerHTML = textoOriginalEntrar;
    }
  }
});

botaoSair?.addEventListener('click', async () => {
  try {
    await sair();
    estado.produtos = [];
    estado.busca = '';
    estado.categoria = 'todos';
    if (inputBusca) inputBusca.value = '';
    if (filtroCategoria) filtroCategoria.value = 'todos';
    formLogin?.reset();
    mostrarErroLogin('');
    mostrarView('login');
  } catch (erro) {
    mostrarToast(erro.message ?? 'Não foi possível sair.', true);
  }
});

// ---------- Demonstração ----------
document.querySelector('[data-preencher-demo]')?.addEventListener('click', () => {
  if (!formLogin) return;
  formLogin.elements.email.value = 'demo@terravivaagro.com.br';
  formLogin.elements.senha.value = 'campo123';
  formLogin.elements.senha.focus();
});

document.querySelector('[data-resetar-demo]')?.addEventListener('click', async () => {
  if (!modoDemo) return;
  const confirmou = window.confirm(
    'Restaurar os produtos de exemplo?\n\nAs alterações feitas no modo demonstração serão perdidas.',
  );
  if (!confirmou) return;

  resetarDemo();
  await carregar();
  mostrarToast('Dados de demonstração restaurados.');
});

// ---------- Início ----------
(async () => {
  try {
    const sessao = await sessaoAtual();
    if (sessao) {
      if (usuario) usuario.textContent = emailDaSessao(sessao);
      mostrarView('painel');
      await carregar();
    } else {
      mostrarView('login');
    }
  } catch (erro) {
    console.warn('Falha ao verificar a sessão:', erro);
    mostrarView('login');
    mostrarErroLogin('Não foi possível verificar a sessão. Entre novamente.');
  }
})();
