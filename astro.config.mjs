import { defineConfig } from 'astro/config';

// Publicado no GitHub Pages como site de projeto:
// https://tchesites.github.io/demo-terra-viva-agro/
// `base` é o nome do repositório; os links internos passam por `src/utils/url.js`.
export default defineConfig({
  site: 'https://tchesites.github.io',
  base: '/demo-terra-viva-agro',
});
