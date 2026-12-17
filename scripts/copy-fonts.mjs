// Copies the curated OFL font files from node_modules into public/fonts.
// Run with: npm run fonts:setup
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'fonts');
mkdirSync(outDir, { recursive: true });

const variablePackages = [
  'inter',
  'fraunces',
  'playfair-display',
  'lora',
  'manrope',
  'sora',
  'plus-jakarta-sans',
  'baloo-2',
  'fredoka',
  'caveat',
];

const staticFiles = [
  ['@fontsource/dm-serif-display', 'dm-serif-display-latin-400-normal.woff2'],
  ['@fontsource/bebas-neue', 'bebas-neue-latin-400-normal.woff2'],
  ['@fontsource/barlow-condensed', 'barlow-condensed-latin-500-normal.woff2'],
  ['@fontsource/barlow-condensed', 'barlow-condensed-latin-600-normal.woff2'],
  ['@fontsource/barlow-condensed', 'barlow-condensed-latin-700-normal.woff2'],
  ['@fontsource/barlow-condensed', 'barlow-condensed-latin-800-normal.woff2'],
];

let copied = 0;

for (const name of variablePackages) {
  const base = name.replace('-variable', '');
  const dir = join(root, 'node_modules', '@fontsource-variable', name, 'files');
  const file = `${base}-latin-wght-normal.woff2`;
  const src = join(dir, file);
  if (!existsSync(src)) {
    const candidates = existsSync(dir) ? readdirSync(dir).filter((f) => f.includes('latin') && f.endsWith('normal.woff2')) : [];
    throw new Error(`Missing font file ${src}. Candidates: ${candidates.join(', ')}`);
  }
  copyFileSync(src, join(outDir, file));
  copied++;
}

for (const [pkg, file] of staticFiles) {
  const src = join(root, 'node_modules', pkg, 'files', file);
  if (!existsSync(src)) throw new Error(`Missing font file ${src}`);
  copyFileSync(src, join(outDir, file));
  copied++;
}

console.log(`Copied ${copied} font files to public/fonts`);
