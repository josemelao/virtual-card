import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { removeCardAssets } from '@/lib/account/delete';
import {
  CardValidationError,
  createCardRecord,
  deleteCardRecord,
  duplicateCardRecord,
  updateCardRecord,
} from '@/features/cards/data';
import { createEmptyContent } from '@/features/cards/defaults';

const envPath = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

const run = Date.now().toString(36);
const email = `cleanup-${run}@example.com`;
const password = 'SenhaForte123!';
let userId = '';
let client: SupabaseClient;

describe('limpeza de imagens ao excluir cartões (incluindo cópias)', () => {
  beforeAll(async () => {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Limpeza' },
    });
    if (error || !data.user) throw error ?? new Error('createUser falhou');
    userId = data.user.id;
    client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }) as SupabaseClient;
    const { error: signInError } = await client.auth.signInWithPassword({ email, password });
    if (signInError) throw signInError;
  });

  afterAll(async () => {
    const { data: cards } = await admin.from('cards').select('id').eq('user_id', userId);
    for (const card of cards ?? []) {
      const prefix = `${userId}/${card.id}`;
      const { data: files } = await admin.storage.from('card-assets').list(prefix, { limit: 200 });
      if (files?.length) await admin.storage.from('card-assets').remove(files.map((f) => `${prefix}/${f.name}`));
    }
    if (userId) await admin.auth.admin.deleteUser(userId).catch(() => undefined);
  });

  it('excluir o cartão original não apaga imagens ainda usadas pela cópia; excluir a cópia apaga', async () => {
    const content = createEmptyContent('beauty');
    content.businessName = 'Studio Original';
    const original = await createCardRecord(client, userId, { segment: 'beauty', familyKey: 'editorial', finishKey: 'marfim', content });

    const assetPath = `${userId}/${original.id}/cover.webp`;
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    );
    const upload = await admin.storage.from('card-assets').upload(assetPath, png, { contentType: 'image/webp', upsert: true });
    expect(upload.error).toBeNull();

    const ref = { path: assetPath, width: 64, height: 64 };
    const { data: updated } = await client
      .from('cards')
      .update({ content: { ...content, coverPhoto: ref } })
      .eq('id', original.id)
      .select('*')
      .single();
    expect(updated).toBeTruthy();

    const copy = await duplicateCardRecord(client, userId, original.id);
    expect(copy.content.businessName).toBe('Studio Original (cópia)');
    expect(copy.content.coverPhoto?.path).toBe(assetPath);

    // Exclui o original (com a limpeza acontecendo antes da exclusão do registro, como na Server Action).
    await removeCardAssets(userId, original.id);
    await deleteCardRecord(client, userId, original.id);

    const afterOriginal = await admin.storage.from('card-assets').list(`${userId}/${original.id}`);
    expect((afterOriginal.data ?? []).map((f) => f.name)).toContain('cover.webp');

    // A cópia continua válida e consegue assinar a própria imagem.
    const { data: signed } = await client.storage.from('card-assets').createSignedUrl(assetPath, 60);
    expect(signed?.signedUrl).toBeTruthy();

    // Agora exclui a cópia: como ninguém mais usa o arquivo, ele é removido.
    await removeCardAssets(userId, copy.id);
    await deleteCardRecord(client, userId, copy.id);
    const afterCopy = await admin.storage.from('card-assets').list(`${userId}/${original.id}`);
    expect((afterCopy.data ?? []).map((f) => f.name)).not.toContain('cover.webp');
  });

  it('recusa referências de imagem fora da pasta do próprio cartão', async () => {
    const base = createEmptyContent('beauty');
    base.businessName = 'Teste de Posse';
    const card = await createCardRecord(client, userId, { segment: 'beauty', familyKey: 'editorial', finishKey: 'marfim', content: base });

    const foreign = {
      ...createEmptyContent('beauty'),
      businessName: 'Teste de Posse',
      coverPhoto: { path: `${userId}/outro-cartao/arquivo.webp`, width: 10, height: 10 },
    };
    await expect(
      updateCardRecord(client, userId, { id: card.id, segment: 'beauty', familyKey: 'editorial', finishKey: 'marfim', content: foreign }),
    ).rejects.toBeInstanceOf(CardValidationError);

    const own = {
      ...createEmptyContent('beauty'),
      businessName: 'Teste de Posse',
      coverPhoto: { path: `${userId}/${card.id}/cover.webp`, width: 10, height: 10 },
    };
    const updated = await updateCardRecord(client, userId, { id: card.id, segment: 'beauty', familyKey: 'editorial', finishKey: 'marfim', content: own });
    expect(updated.content.coverPhoto?.path).toBe(`${userId}/${card.id}/cover.webp`);

    await deleteCardRecord(client, userId, card.id);
  });
});
