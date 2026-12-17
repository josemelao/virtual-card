// Uso: node scripts/inspect-pdf.mjs <arquivo.pdf>
import { readFileSync } from 'node:fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const file = process.argv[2];
const data = new Uint8Array(readFileSync(file));
const doc = await getDocument({ data, useSystemFonts: true, verbosity: 0 }).promise;
console.log('pages:', doc.numPages);
const summary = [];
for (let i = 1; i <= doc.numPages; i++) {
  const page = await doc.getPage(i);
  const viewport = page.getViewport({ scale: 1 });
  const text = await page.getTextContent();
  const annotations = await page.getAnnotations();
  const links = annotations.filter((a) => a.subtype === 'Link').map((a) => ({ url: a.url, dest: a.dest, unsafe: a.unsafeUrl }));
  summary.push({ page: i, width: viewport.width, height: viewport.height, textSample: text.items.map((t) => t.str).filter(Boolean).slice(0, 18).join(' | '), links });
}
console.log(JSON.stringify(summary, null, 2));
