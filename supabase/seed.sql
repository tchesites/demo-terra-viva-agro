-- Produtos iniciais do demo. Rode depois do schema.sql.
-- O `do nothing` preserva preços e fotos já alterados no painel.

insert into public.produtos
  (loja, slug, nome, marca, categoria, descricao, preco, unidade, imagem, destaque, disponivel, ordem)
values
  ('terra-viva', 'racao-equina-premium', 'Ração Equina Premium', 'Campo Forte', 'nutricao-animal',
   'Flocos de milho, aveia e farelo de soja. Pra manter o cavalo forte no trabalho e no lazer.',
   89.90, 'Saco 25 kg', '/produtos/racao-equina-premium.webp', true, true, 1),

  ('terra-viva', 'sal-mineral-bovino', 'Sal Mineral Bovina', 'Mineral RS', 'nutricao-animal',
   'Cálcio, fósforo e microminerais pra suplementar o rebanho na pastagem.',
   47.50, 'Saco 10 kg', '/produtos/sal-mineral-bovino.webp', false, true, 2),

  ('terra-viva', 'vermifugo-oral-bovino', 'Vermífugo Oral Bovino', 'AgroVet', 'saude-animal',
   'Controle de verminose em bovinos de corte e leite. Aplicação oral, dosagem por peso.',
   119.00, 'Galão 5 L', '/produtos/vermifugo-oral-bovino.webp', true, true, 3),

  ('terra-viva', 'shampoo-carrapaticida', 'Shampoo Carrapaticida', 'EquiCare', 'saude-animal',
   'Limpa, hidrata e ajuda no controle de carrapatos e moscas em equinos.',
   36.90, 'Frasco 500 ml', '/produtos/shampoo-carrapaticida.webp', false, true, 4),

  ('terra-viva', 'sementes-pastagem-brachiaria', 'Sementes de Pastagem', 'Semente Boa', 'sementes-mudas',
   'Brachiaria brizantha, sementes certificadas pra reforma de pasto. Rende até 1 hectare.',
   78.00, 'Saco 10 kg', '/produtos/sementes-pastagem-brachiaria.webp', true, true, 5),

  ('terra-viva', 'mudas-eucalipto', 'Mudas de Eucalipto', 'Viveiro Verde', 'sementes-mudas',
   'Mudas de eucalipto citriodora com 30 a 40 cm, prontas pro plantio.',
   45.00, 'Caixa 20 un.', '/produtos/mudas-eucalipto.webp', false, true, 6),

  ('terra-viva', 'enxada-forjada', 'Enxada Forjada 2,5 lb', 'Ferro Campo', 'ferramentas',
   'Lâmina forjada e cabo de madeira envernizado. Pra capinar, abrir canteiro e plantar.',
   64.90, 'Unidade', '/produtos/enxada-forjada.webp', true, true, 7),

  ('terra-viva', 'botina-couro', 'Botina de Couro', 'Passo Firme', 'ferramentas',
   'Couro curtido, solado antiderrapante e bico reforçado. Numeração 37 ao 44.',
   189.00, 'Par', '/produtos/botina-couro.webp', false, true, 8),

  ('terra-viva', 'pulverizador-costal', 'Pulverizador Costal 20 L', 'Verdejante', 'jardim-horta',
   'Bomba de pressão com alça acolchoada e bicos ajustáveis. Pra horta, pomar e jardim.',
   149.90, 'Unidade', '/produtos/pulverizador-costal.webp', false, true, 9),

  ('terra-viva', 'terra-vegetal', 'Terra Vegetal', 'Solo Vivo', 'jardim-horta',
   'Mistura peneirada de terra, composto e casca de arroz. Pra vasos, canteiros e horta.',
   18.90, 'Saco 20 kg', '/produtos/terra-vegetal.webp', false, true, 10),

  ('terra-viva', 'corda-sisal', 'Corda de Sisal 10 m', 'Laço Forte', 'casa-campo',
   'Corda natural de 8 mm, resistente e versátil. Pra amarração, cerca e lida no galpão.',
   29.90, 'Rolo 10 m', '/produtos/corda-sisal.webp', false, true, 11),

  ('terra-viva', 'luvas-raspa', 'Luvas de Raspa', 'Mão na Roça', 'casa-campo',
   'Par de luvas de raspa com punho de elástico. Proteção pra lida, oficina e jardinagem.',
   14.50, 'Par', '/produtos/luvas-raspa.webp', false, true, 12)
on conflict (loja, slug) do nothing;
