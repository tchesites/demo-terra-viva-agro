// HTML do card de produto usado depois da hidratação do catálogo.
// Precisa espelhar o markup de `src/components/ProdutoCard.astro` — os estilos
// do card são globais justamente pra valer nos dois caminhos.

import { categoriaPorSlug } from '../data/categorias.js';
import { linkProduto } from '../data/negocio.js';
import { url } from '../utils/url.js';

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

const SVG_ESTRELA = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>`;

const SVG_WHATSAPP = `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>`;

export function cardProdutoHtml(produto) {
  const categoria = categoriaPorSlug(produto.categoria);
  const nome = escapar(produto.nome);
  const marca = escapar(produto.marca || '');
  const descricao = escapar(produto.descricao || '');
  const unidade = escapar(produto.unidade || '');
  const tag = escapar(categoria?.nome ?? produto.categoria);
  const preco = formatarPreco(produto.preco);
  const imagem = escapar(resolverImagem(produto.imagem));
  const slug = escapar(produto.slug || '');
  const categoriaSlug = escapar(produto.categoria || '');
  const destaque = Boolean(produto.destaque);
  const disponivel = Boolean(produto.disponivel);
  const ordem = Number(produto.ordem) || 0;

  const estrela =
    destaque && disponivel
      ? `<span class="produto-card__destaque" title="Destaque da loja">${SVG_ESTRELA}</span>`
      : '';

  const acao = disponivel
    ? `<a class="btn btn--solid btn--pequeno produto-card__btn" href="${escapar(linkProduto(produto.nome))}" target="_blank" rel="noopener" aria-label="Comprar ${nome} pelo WhatsApp">${SVG_WHATSAPP} Pedir</a>`
    : '<span class="produto-card__btn produto-card__btn--off">Indisponível</span>';

  return `<article class="produto-card" data-produto="${slug}" data-categoria="${categoriaSlug}" data-nome="${nome}" data-preco="${Number(produto.preco) || 0}" data-destaque="${destaque}" data-disponivel="${disponivel}" data-ordem="${ordem}">
    <div class="produto-card__midia">
      <img src="${imagem}" alt="${nome} — ${marca}" width="800" height="600" loading="lazy" decoding="async" />
      <span class="produto-card__tag">${tag}</span>
      ${!disponivel ? '<span class="produto-card__aviso">Indisponível no momento</span>' : ''}
      ${estrela}
    </div>
    <div class="produto-card__corpo">
      ${marca ? `<p class="produto-card__marca">${marca}</p>` : ''}
      <h3 class="produto-card__nome">${nome}</h3>
      <p class="produto-card__desc">${descricao}</p>
      <div class="produto-card__rodape">
        <p class="produto-card__preco">${preco}<span>${unidade}</span></p>
        ${acao}
      </div>
    </div>
  </article>`;
}
