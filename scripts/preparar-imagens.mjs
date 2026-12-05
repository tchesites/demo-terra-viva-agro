// Prepara as fotos originais (assets/fotos-originais, fora do git)
// em WebP no tamanho usado pelo site. Rodar com `npm run imagens`.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const jobs = [
  // Foto principal do hero e foto da loja
  { origem: 'assets/fotos-originais/hero.jpg', destino: 'public/hero.webp', largura: 1200, altura: 900 },
  { origem: 'assets/fotos-originais/loja2.jpg', destino: 'public/loja.webp', largura: 1200, altura: 900 },

  // Produtos (4:3, 800px é o dobro do card de 368px)
  { origem: 'assets/fotos-originais/produtos/racao-equina-premium.jpg', destino: 'public/produtos/racao-equina-premium.webp' },
  { origem: 'assets/fotos-originais/produtos/sal-mineral-bovino.jpg', destino: 'public/produtos/sal-mineral-bovino.webp' },
  { origem: 'assets/fotos-originais/produtos/vermifugo-oral-bovino.jpg', destino: 'public/produtos/vermifugo-oral-bovino.webp', posicao: 'top' },
  { origem: 'assets/fotos-originais/produtos/shampoo-carrapaticida.jpg', destino: 'public/produtos/shampoo-carrapaticida.webp' },
  { origem: 'assets/fotos-originais/produtos/sementes-pastagem.jpg', destino: 'public/produtos/sementes-pastagem-brachiaria.webp' },
  { origem: 'assets/fotos-originais/produtos/mudas-eucalipto.jpg', destino: 'public/produtos/mudas-eucalipto.webp' },
  { origem: 'assets/fotos-originais/produtos/enxada-forjada-2.jpg', destino: 'public/produtos/enxada-forjada.webp' },
  { origem: 'assets/fotos-originais/produtos/botina-couro.jpg', destino: 'public/produtos/botina-couro.webp' },
  { origem: 'assets/fotos-originais/produtos/pulverizador-costal.jpg', destino: 'public/produtos/pulverizador-costal.webp' },
  { origem: 'assets/fotos-originais/produtos/terra-vegetal.jpg', destino: 'public/produtos/terra-vegetal.webp' },
  { origem: 'assets/fotos-originais/produtos/corda-nylon.jpg', destino: 'public/produtos/corda-sisal.webp' },
  { origem: 'assets/fotos-originais/produtos/luvas-raspa.jpg', destino: 'public/produtos/luvas-raspa.webp' },
];

await mkdir(path.join(raiz, 'public/produtos'), { recursive: true });

for (const job of jobs) {
  const origem = path.join(raiz, job.origem);
  const destino = path.join(raiz, job.destino);
  const largura = job.largura ?? 800;
  const altura = job.altura ?? 600;

  const info = await sharp(origem)
    .rotate()
    .resize(largura, altura, {
      fit: 'cover',
      position: job.posicao ?? 'attention',
      withoutEnlargement: true,
    })
    .webp({ quality: 80, effort: 5 })
    .toFile(destino);

  console.log(
    `${path.basename(destino)} — ${info.width}×${info.height} — ${(info.size / 1024).toFixed(0)} KB`,
  );
}
