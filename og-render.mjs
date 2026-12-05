#!/usr/bin/env node
/**
 * Gera a imagem de preview (og-image 1200×630) a partir do card HTML.
 *
 * Uso:
 *   node og-render.mjs docs/og-card.html public/og-image.png
 *
 * Precisa do Chrome ou Edge instalado (o script procura sozinho). Se o PNG
 * passar de 300 KB e o projeto tiver `sharp` instalado, comprime sozinho.
 * Se a marca for outra, ajuste as cores e o texto no próprio HTML do card.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const LIMITE_BYTES = 300 * 1024;

const [cardArg, outArg] = process.argv.slice(2);
if (!cardArg || !outArg) {
  console.error('uso: node og-render.mjs <card.html> <saida.png>');
  process.exit(1);
}

const card = resolve(cardArg);
const out = resolve(outArg);
if (!existsSync(card)) {
  console.error(`card não encontrado: ${card}`);
  process.exit(1);
}
mkdirSync(dirname(out), { recursive: true });

function acharNavegador() {
  const windows = [
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
    process.env['PROGRAMFILES(X86)'] && join(process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'),
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe'),
    process.env['PROGRAMFILES(X86)'] && join(process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'),
  ].filter(Boolean);
  const linux = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];
  const wsl = [
    '/mnt/c/Program Files/Google/Chrome/Application/chrome.exe',
    '/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/mnt/c/Program Files/Microsoft/Edge/Application/msedge.exe',
  ];
  const candidatos =
    process.platform === 'win32'
      ? windows
      : [...linux, ...(existsSync('/mnt/c/Windows') ? wsl : [])];

  for (const c of candidatos) {
    if (process.platform === 'win32' || c.startsWith('/mnt/c/')) {
      if (existsSync(c)) return c;
    } else {
      const r = spawnSync('which', [c], { stdio: 'ignore' });
      if (r.status === 0) return c;
    }
  }
  return null;
}

const navegador = acharNavegador();
if (!navegador) {
  console.error('Chrome/Edge não encontrado. Instale um dos dois ou gere o screenshot à mão.');
  process.exit(1);
}

// No WSL o Chrome é o do Windows: os caminhos precisam ir no formato C:\...
const ehWsl = process.platform === 'linux' && navegador.startsWith('/mnt/c/');
const paraWindows = (caminho) => {
  if (!ehWsl) return caminho;
  const r = spawnSync('wslpath', ['-w', caminho], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : caminho;
};

const perfilLinux = ehWsl
  ? join('/mnt/c/Windows/Temp', `og-render-${Date.now()}`)
  : join(tmpdir(), `og-render-${Date.now()}`);
const perfil = ehWsl ? paraWindows(perfilLinux) : perfilLinux;
const urlCard = ehWsl
  ? `file:///${paraWindows(card).replace(/\\/g, '/')}`
  : pathToFileURL(card).href;
const saidaChrome = ehWsl ? paraWindows(out) : out;

const r = spawnSync(
  navegador,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--user-data-dir=${perfil}`,
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=8000',
    `--screenshot=${saidaChrome}`,
    urlCard,
  ],
  { stdio: 'ignore' }
);
rmSync(perfilLinux, { recursive: true, force: true });

// O Chrome pode retornar antes de terminar de gravar o arquivo.
const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for (let i = 0; i < 40 && !existsSync(out); i++) dormir(250);

if (!existsSync(out)) {
  console.error('o navegador não gerou a imagem (código ' + r.status + ').');
  process.exit(1);
}

let bytes = statSync(out).size;
console.log(`${out} — ${(bytes / 1024).toFixed(0)} KB`);

if (bytes > LIMITE_BYTES) {
  try {
    const { default: sharp } = await import('sharp');
    const buf = await sharp(out).png({ compressionLevel: 9, palette: true, colours: 256 }).toBuffer();
    if (buf.length < bytes) {
      const { writeFileSync } = await import('node:fs');
      writeFileSync(out, buf);
      bytes = buf.length;
      console.log(`comprimido — ${(bytes / 1024).toFixed(0)} KB`);
    }
  } catch {
    console.warn('acima de 300 KB: instale `sharp` ou simplifique o card antes de publicar.');
  }
}
