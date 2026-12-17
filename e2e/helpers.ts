import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { Page } from '@playwright/test';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env.local');
if (existsSync(envPath)) process.loadEnvFile(envPath);

export const TEST_PASSWORD = 'SenhaForte123!';

export function adminClient(): SupabaseClient {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}@example.com`;
}

export async function findUserByEmail(email: string) {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw error;
  return data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function deleteUserCompletely(userId: string | null | undefined, email?: string) {
  if (!userId && !email) return;
  const admin = adminClient();
  let id = userId;
  if (!id && email) {
    const user = await findUserByEmail(email);
    id = user?.id;
  }
  if (!id) return;

  const { data: cards } = await admin.from('cards').select('id').eq('user_id', id);
  for (const card of cards ?? []) {
    const prefix = `${id}/${card.id}`;
    const { data: files } = await admin.storage.from('card-assets').list(prefix, { limit: 200 });
    if (files?.length) await admin.storage.from('card-assets').remove(files.map((file) => `${prefix}/${file.name}`));
  }
  await admin.auth.admin.deleteUser(id).catch(() => undefined);
}

export interface SimplePdfInfo {
  numPages: number;
  pages: { width: number; height: number; text: string; linkUrls: string[]; linkDests: string[] }[];
}

/** Lê páginas, tamanho, texto e anotações de link de um PDF gerado. */
export async function inspectPdf(filePath: string): Promise<SimplePdfInfo> {
  const data = new Uint8Array(readFileSync(filePath));
  const doc = await getDocument({ data, useSystemFonts: true, verbosity: 0 }).promise;
  const pages: SimplePdfInfo['pages'] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent();
    const annotations = await page.getAnnotations();
    pages.push({
      width: Math.round(viewport.width * 100) / 100,
      height: Math.round(viewport.height * 100) / 100,
      text: content.items.map((item) => ('str' in item ? item.str : '')).join(' '),
      linkUrls: annotations.filter((a) => a.subtype === 'Link' && typeof a.url === 'string').map((a) => a.url as string),
      linkDests: annotations.filter((a) => a.subtype === 'Link' && typeof a.dest === 'string').map((a) => a.dest as string),
    });
  }
  return { numPages: doc.numPages, pages };
}

export function ensureDirFor(filePath: string) {
  mkdirSync(dirname(filePath), { recursive: true });
}

export async function signInViaUi(page: Page, email: string, password: string) {
  await page.goto('/entrar');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await Promise.all([page.waitForURL(/\/cartoes/), page.getByRole('button', { name: 'Entrar', exact: true }).click()]);
}
