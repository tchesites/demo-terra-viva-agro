# Terra Viva Agropecuária (demo)

- **Cliente:** Terra Viva Agropecuária (fictício)
- **Entidade:** tche-sites
- **Stack:** Astro 5 + Supabase (auth, banco e storage)
- **Status:** ativo
- **Repo:** `tchesites/demo-terra-viva-agro` — `git@github.com-tchesites:tchesites/demo-terra-viva-agro.git`
- **Como rodar:** `npm install` · `npm run dev`

## Sobre

Demo de catálogo para agropecuária: o cliente navega por categorias, vê preço e
unidade e pede cada produto direto no WhatsApp com a mensagem
`Olá, quero comprar [produto]`. Um painel em `/admin/` permite login, cadastro,
edição, exclusão, troca de foto e disponibilidade — sem deploy para atualizar
preço.

O site é estático (Astro) no GitHub Pages. O catálogo é renderizado no build e
hidratado com os dados atuais do Supabase; se o Supabase não estiver
configurado, cai no **modo demonstração local** (localStorage), com as
credenciais de teste na tela de login.

## Funcionalidades

- Home com hero, categorias, destaques, como comprar, história da loja,
  endereço/horários e CTA final.
- Catálogo com busca sem acento, filtro por categoria, ordenação por preço/nome
  e contagem de resultados.
- Link de WhatsApp por produto com mensagem pronta.
- Painel `/admin/` com:
  - login e sessão (Supabase Auth ou demo);
  - lista com busca, filtro e status;
  - cadastro/edição com nome, marca, categoria, preço, unidade, descrição e
    destaque;
  - upload de foto para o bucket `produtos` (modo demo comprime e guarda como
    data URL);
  - alternância rápida de disponibilidade e exclusão com confirmação.
- Responsivo, acessível (foco visível, link de pular, `aria-*`) e com
  `prefers-reduced-motion`.
- `<head>` completo, JSON-LD de `Store` e `og-image` 1200×630.

## Estrutura

- `src/pages/index.astro` — home.
- `src/pages/catalogo/index.astro` — catálogo e filtros.
- `src/pages/admin/index.astro` — painel.
- `src/components/` — header, footer, cards, ícones e botão de WhatsApp.
- `src/data/` — dados da loja, categorias e seed de produtos.
- `src/lib/` — Supabase, modo demo, leitura pública e operações do painel.
- `src/scripts/` — hidratação do catálogo e lógica do painel.
- `supabase/schema.sql` e `supabase/seed.sql` — banco, RLS e produtos iniciais.
- `docs/` — setup do Supabase, usuários do painel, créditos das fotos e card do OG.
- `public/produtos/` — fotos em WebP.

## Decisões

- **Astro estático + Supabase** em vez de um servidor próprio: mantém o padrão
  de demo no GitHub Pages e ainda dá login, CRUD e fotos sem deploy.
- **Catálogo renderizado no build + hidratado**: a primeira pintura já mostra
  os produtos (bom para SEO e para quem abre no 3G); o JavaScript troca pelos
  dados atuais. Se a API falhar, os cards do build continuam na tela.
- **Modo demonstração local**: sem as variáveis `PUBLIC_SUPABASE_*`, o painel
  funciona no navegador para apresentar o fluxo. Não é banco compartilhado; o
  aviso fica visível na tela.
- **RLS desde o início**: a chave anon é pública, como em qualquer site
  Supabase. Visitante só lê produto disponível; escrita exige estar em
  `public.admins`.
- **Um produto = um card**, sem página de detalhe: o pedido é o CTA e o link já
  vai para o WhatsApp com o nome do produto, que é o fluxo pedido pelo cliente.
- **Fotos de banco de imagens** (Pexels) no demo; a loja real troca pelo painel.
  Créditos em [`docs/creditos-fotos.md`](docs/creditos-fotos.md).

## Painel

- URL local: `http://localhost:4321/demo-terra-viva-agro/admin/`
- Modo demonstração: `demo@terravivaagro.com.br` / `campo123`
- Para usar o banco de verdade, siga
  [`docs/supabase-setup.md`](docs/supabase-setup.md). Depois do setup, o login
  passa a ser o usuário criado no Supabase e o aviso de demo desaparece.
- Para criar ou remover um usuário do painel, siga
  [`docs/criar-usuario-admin.md`](docs/criar-usuario-admin.md).

> O painel é `noindex` e não aparece no menu do site. Ainda assim, qualquer
> pessoa pode abrir a URL; quem protege os dados é o RLS + login.

## Deploy

- **GitHub Pages via Actions**, workflow em `.github/workflows/deploy.yml`
  (`checkout@v7` → `withastro/action@v6` → `deploy-pages@v5`).
- Antes do primeiro push: no GitHub, **Settings → Pages → Source = GitHub
  Actions**. Sem isso o `deploy-pages` falha com “Get Pages site failed”.
- Variáveis opcionais do build: `PUBLIC_SUPABASE_URL` e
  `PUBLIC_SUPABASE_ANON_KEY` em **Settings → Secrets and variables → Actions →
  Variables**. Sem elas o site publicado fica em modo demonstração.
- URL publicada: `https://tchesites.github.io/demo-terra-viva-agro/`
  (primeiro deploy em 05/12/2026).
- `astro.config.mjs` fixa `site` + `base`; todo link interno passa por
  `src/utils/url.js`.

## Publicação e compartilhamento

- `public/og-image.png` em 1200×630 (162 KB), arte em `docs/og-card.html`.
- Para regerar o PNG: `node og-render.mjs docs/og-card.html public/og-image.png`
  (precisa de Chrome ou Edge instalado).
- Favicon SVG e `apple-touch-icon.png` 180×180.
- Checklist completo: `_shared/templates/checklist-site.md`.
- Depois do deploy, conferir as tags no `view-source:` e rodar a URL no
  Facebook Sharing Debugger para limpar o cache do WhatsApp.

## Pendências

- [x] Criar o repositório `tchesites/demo-terra-viva-agro` (público, topic
      `demo`) e dar push na `main` (05/12/2026).
- [x] Ligar **Settings → Pages → Source = GitHub Actions** (05/12/2026).
- [x] Configurar o Supabase: schema, RLS, seed, usuário admin e chaves
      (05/12/2026).
- [x] Criar as variables `PUBLIC_SUPABASE_URL` e `PUBLIC_SUPABASE_ANON_KEY`
      (publishable key) em **Settings → Secrets and variables → Actions →
      Variables** (05/12/2026).
- [ ] Revisar as fotos do catálogo com o cliente real (o demo usa Pexels).
- [ ] Trocar o número de WhatsApp em `src/data/negocio.js` quando o demo virar
      cliente real.

## Fotos

As imagens usadas estão em `public/produtos/` e foram recortadas por
`scripts/preparar-imagens.mjs`. Os originais ficam em
`assets/fotos-originais/`, que está no `.gitignore` — o repositório guarda só os
WebP finais. Para trocar uma foto: substitua o WebP mantendo o nome, ou use o
upload no painel. Créditos em [`docs/creditos-fotos.md`](docs/creditos-fotos.md).
