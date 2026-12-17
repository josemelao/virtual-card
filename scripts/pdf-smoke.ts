// Fumaça do pipeline de PDF: cria usuário e cartão reais no Supabase local,
// envia as fotos de exemplo para o bucket privado e gera o PDF pela rota de impressão.
// Uso: npx tsx scripts/pdf-smoke.ts [familia] [acabamento] [segmento]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import { renderCardPdf } from '../src/lib/pdf/render';
import {
  buildBeautySampleContent,
  buildFoodSampleContent,
  buildServicesSampleContent,
  buildStressContent,
} from '../src/templates/fixtures/sample-cards';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const envPath = join(root, '.env.local');
if (existsSync(envPath)) process.loadEnvFile(envPath);

const familyKey = process.argv[2] ?? 'editorial';
const finishKey = process.argv[3] ?? 'marfim';
const fixture = process.argv[4] ?? 'beauty';

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const email = `pdf-smoke-${Date.now()}@example.com`;
const { data: created, error: userError } = await admin.auth.admin.createUser({
  email,
  password: 'SenhaForte123!',
  email_confirm: true,
  user_metadata: { full_name: 'Teste PDF' },
});
if (userError || !created.user) throw userError ?? new Error('sem usuário');
const userId = created.user.id;
const cardId = crypto.randomUUID();

const content =
  fixture === 'stress'
    ? buildStressContent('beauty')
    : fixture === 'food'
      ? buildFoodSampleContent()
      : fixture === 'services'
        ? buildServicesSampleContent()
        : buildBeautySampleContent();

const sampleFiles = [
  'beauty-cover.jpg',
  'beauty-hands.jpg',
  'beauty-nails.jpg',
  'beauty-makeup.jpg',
  'services-cover.jpg',
  'services-engine.jpg',
  'food-cover.jpg',
  'food-burger.jpg',
  'food-pizza.jpg',
  'food-drink.jpg',
  'food-coffee.jpg',
];

// Envia as fotos de exemplo usadas pelo fixture para o bucket privado do cartão.
for (const file of sampleFiles) {
  const original = readFileSync(join(root, 'public', 'samples', file));
  const webp = await sharp(original).resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
  const webpName = file.replace(/\.jpg$/, '.webp');
  const { error } = await admin.storage.from('card-assets').upload(`${userId}/${cardId}/${webpName}`, webp, {
    contentType: 'image/webp',
    upsert: true,
  });
  if (error) throw error;
}

const rewrite = (ref: { path: string; width: number; height: number } | null) => {
  if (!ref) return ref;
  const file = basename(ref.path).replace(/\.jpg$/, '.webp');
  return { ...ref, path: `${userId}/${cardId}/${file}` };
};
content.coverPhoto = rewrite(content.coverPhoto);
content.logo = rewrite(content.logo);
for (const category of content.catalog.categories) {
  for (const item of category.items) item.photo = rewrite(item.photo);
}

const { error: insertError } = await admin.from('cards').insert({
  id: cardId,
  user_id: userId,
  segment: fixture === 'food' ? 'food' : fixture === 'services' ? 'services' : 'beauty',
  family_key: familyKey,
  finish_key: finishKey,
  content,
});
if (insertError) throw insertError;

const started = Date.now();
const pdf = await renderCardPdf({ baseUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000', cardId, userId });
const out = join(process.env.TEMP ?? '/tmp', `smoke-${familyKey}-${finishKey}-${fixture}.pdf`);
writeFileSync(out, pdf);
console.log(JSON.stringify({ out, bytes: pdf.length, ms: Date.now() - started, cardId, userId }));

// Limpeza
const { data: files } = await admin.storage.from('card-assets').list(`${userId}/${cardId}`);
if (files?.length) await admin.storage.from('card-assets').remove(files.map((f) => `${userId}/${cardId}/${f.name}`));
await admin.auth.admin.deleteUser(userId);
