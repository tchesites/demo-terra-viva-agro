// Filtros e atualização do catálogo. O HTML estático já vem do Astro com o
// seed; este script troca pelos dados atuais (Supabase ou localStorage) e
// aplica busca, categoria e ordenação.

import { listarProdutosPublicos } from '../lib/catalogo-publico.js';
import { cardProdutoHtml } from '../lib/card-html.js';
import { produtos as seed } from '../data/produtos.js';
import { categorias } from '../data/categorias.js';

const grade = document.querySelector('[data-grade]');
const vazio = document.querySelector('[data-vazio]');
const contagem = document.querySelector('[data-contagem]');
const status = document.querySelector('[data-status]');
const statusTexto = document.querySelector('[data-status-texto]');
const limpar = document.querySelector('[data-limpar]');
const inputBusca = document.querySelector('#busca-catalogo');
const formBusca = document.querySelector('[data-form-busca]');
const selectOrdem = document.querySelector('[data-ordenar]');
const chips = [...document.querySelectorAll('[data-filtro]')];

if (grade) {
  const normalizar = (produto) => ({
    ...produto,
    preco: Number(produto.preco) || 0,
    ordem: Number(produto.ordem) || 0,
    destaque: Boolean(produto.destaque),
    disponivel: Boolean(produto.disponivel),
  });

  let todos = seed.filter((produto) => produto.disponivel).map(normalizar);

  const params = new URLSearchParams(window.location.search);
  const estado = {
    q: params.get('q') ?? '',
    categoria: params.get('categoria') ?? 'todos',
    ordem: 'relevancia',
  };

  if (!categorias.some((categoria) => categoria.slug === estado.categoria)) {
    estado.categoria = 'todos';
  }

  const semAcento = (texto) =>
    String(texto)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();

  const nomeCategoria = (slug) =>
    categorias.find((categoria) => categoria.slug === slug)?.nome ?? slug;

  const textoBusca = (produto) =>
    `${produto.nome} ${produto.marca ?? ''} ${produto.descricao ?? ''} ${nomeCategoria(produto.categoria)}`;

  const ordenar = (lista) => {
    const copia = [...lista];

    if (estado.ordem === 'preco-asc') {
      return copia.sort((a, b) => a.preco - b.preco || a.nome.localeCompare(b.nome, 'pt-BR'));
    }

    if (estado.ordem === 'preco-desc') {
      return copia.sort((a, b) => b.preco - a.preco || a.nome.localeCompare(b.nome, 'pt-BR'));
    }

    if (estado.ordem === 'nome') {
      return copia.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    }

    return copia.sort(
      (a, b) =>
        Number(b.destaque) - Number(a.destaque) ||
        a.ordem - b.ordem ||
        a.nome.localeCompare(b.nome, 'pt-BR'),
    );
  };

  const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  const combinaTermo = (texto, termo) => {
    const alvo = semAcento(texto);
    return termo
      .split(/\s+/)
      .filter(Boolean)
      .every((token) => new RegExp(`(^|[^a-z0-9])${escaparRegex(token)}`).test(alvo));
  };

  const atualizarContagens = (termo) => {
    const base = termo ? todos.filter((produto) => combinaTermo(textoBusca(produto), termo)) : todos;

    document.querySelectorAll('[data-conta]').forEach((elemento) => {
      const slug = elemento.dataset.conta;
      const total =
        slug === 'todos'
          ? base.length
          : base.filter((produto) => produto.categoria === slug).length;
      elemento.textContent = String(total);
    });
  };

  const atualizarUrl = () => {
    const query = new URLSearchParams();
    if (estado.q) query.set('q', estado.q);
    if (estado.categoria !== 'todos') query.set('categoria', estado.categoria);
    const sufixo = query.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${sufixo ? `?${sufixo}` : ''}`,
    );
  };

  const aplicar = () => {
    const termo = semAcento(estado.q);

    let lista = todos.filter(
      (produto) => estado.categoria === 'todos' || produto.categoria === estado.categoria,
    );

    if (termo) {
      lista = lista.filter((produto) => combinaTermo(textoBusca(produto), termo));
    }

    lista = ordenar(lista);

    grade.innerHTML = lista.map(cardProdutoHtml).join('');
    grade.hidden = lista.length === 0;
    vazio.hidden = lista.length > 0;

    if (contagem) {
      contagem.textContent = `${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'}`;
    }

    if (limpar) {
      limpar.hidden = !estado.q && estado.categoria === 'todos';
    }

    chips.forEach((chip) => {
      const ativo = chip.dataset.filtro === estado.categoria;
      chip.classList.toggle('is-ativo', ativo);
      chip.setAttribute('aria-pressed', String(ativo));
    });

    atualizarContagens(termo);
    atualizarUrl();
  };

  const limparFiltros = () => {
    estado.q = '';
    estado.categoria = 'todos';
    estado.ordem = 'relevancia';
    if (inputBusca) inputBusca.value = '';
    if (selectOrdem) selectOrdem.value = 'relevancia';
    aplicar();
    inputBusca?.focus();
  };

  // Controles
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      estado.categoria = chip.dataset.filtro ?? 'todos';
      aplicar();
    });
  });

  if (formBusca) {
    formBusca.addEventListener('submit', (evento) => {
      evento.preventDefault();
      estado.q = inputBusca?.value ?? '';
      aplicar();
    });
  }

  if (inputBusca) {
    let temporizador;
    inputBusca.addEventListener('input', () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(() => {
        estado.q = inputBusca.value;
        aplicar();
      }, 140);
    });
  }

  if (selectOrdem) {
    selectOrdem.addEventListener('change', () => {
      estado.ordem = selectOrdem.value;
      aplicar();
    });
  }

  document.querySelectorAll('[data-limpar], [data-limpar-vazio]').forEach((botao) => {
    botao.addEventListener('click', limparFiltros);
  });

  // Sincroniza os controles com a URL na primeira carga.
  if (inputBusca) inputBusca.value = estado.q;
  aplicar();

  // Busca os dados atuais sem bloquear a primeira pintura.
  (async () => {
    try {
      todos = await listarProdutosPublicos();
      if (statusTexto) statusTexto.textContent = 'Preços atualizados pela loja';
      status?.classList.remove('catalogo__status--erro');
    } catch (erro) {
      console.warn('Não foi possível atualizar o catálogo:', erro);
      if (statusTexto) {
        statusTexto.textContent = 'Mostrando os últimos preços. Não foi possível atualizar agora.';
      }
      status?.classList.add('catalogo__status--erro');
    }
    aplicar();
  })();
}
