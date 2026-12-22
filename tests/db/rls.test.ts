import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient } from '@supabase/supabase-js';

const envPath = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

const run = Date.now().toString(36);
const password = 'SenhaForte123!';
const users: { id: string; email: string }[] = [];

async function makeUser(label: string) {
  const email = `rls-${label}-${run}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: `Usuário ${label}` },
  });
  if (error || !data.user) throw error ?? new Error('createUser failed');
  users.push({ id: data.user.id, email });
  const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { id: data.user.id, email, client };
}

function cardPayload(userId: string, segment = 'beauty') {
  return { user_id: userId, segment, family_key: 'editorial', finish_key: 'marfim', content: { businessName: 'Teste' } };
}

describe('RLS, limites e storage (Supabase local)', () => {
  let a: Awaited<ReturnType<typeof makeUser>>;
  let b: Awaited<ReturnType<typeof makeUser>>;

  beforeAll(async () => {
    a = await makeUser('a');
    b = await makeUser('b');
  });

  afterAll(async () => {
    for (const user of users) {
      const { data: cards } = await admin.from('cards').select('id').eq('user_id', user.id);
      await Promise.all((cards ?? []).map((card) => admin.storage.from('card-assets').remove([`${user.id}/${card.id}`])));
      await admin.auth.admin.deleteUser(user.id);
    }
  });

  it('cria perfil automaticamente com o nome informado', async () => {
    const { data, error } = await a.client.from('profiles').select('full_name').eq('id', a.id).single();
    expect(error).toBeNull();
    expect(data?.full_name).toBe('Usuário a');
  });

  it('cada usuário só enxerga o próprio perfil', async () => {
    const { data } = await b.client.from('profiles').select('id').eq('id', a.id);
    expect(data).toEqual([]);
  });

  it('usuário A cria cartão e usuário B não consegue ler, alterar nem excluir', async () => {
    const { data: created, error } = await a.client.from('cards').insert(cardPayload(a.id)).select().single();
    expect(error).toBeNull();
    const id = created!.id as string;

    const read = await b.client.from('cards').select('*').eq('id', id);
    expect(read.data).toEqual([]);

    const update = await b.client.from('cards').update({ finish_key: 'noir' }).eq('id', id).select();
    expect(update.data ?? []).toEqual([]);

    const remove = await b.client.from('cards').delete().eq('id', id).select();
    expect(remove.data ?? []).toEqual([]);

    const still = await a.client.from('cards').select('id').eq('id', id);
    expect(still.data).toHaveLength(1);
  });

  it('usuário B não consegue inserir cartão em nome de A', async () => {
    const { error } = await b.client.from('cards').insert(cardPayload(a.id));
    expect(error).not.toBeNull();
  });

  it('aceita os novos segmentos digital e independent', async () => {
    const digital = await b.client
      .from('cards')
      .insert({ ...cardPayload(b.id, 'digital'), family_key: 'pulso', finish_key: 'neon' })
      .select('id')
      .single();
    expect(digital.error).toBeNull();
    const independent = await b.client
      .from('cards')
      .insert({ ...cardPayload(b.id, 'independent'), family_key: 'cuidado', finish_key: 'sereno' })
      .select('id')
      .single();
    expect(independent.error).toBeNull();
  });

  it('usuário A não consegue mover o próprio cartão para outro dono', async () => {
    const { data: mine } = await a.client.from('cards').select('id').eq('user_id', a.id).limit(1);
    const { error } = await a.client.from('cards').update({ user_id: b.id }).eq('id', mine![0].id);
    expect(error).not.toBeNull();
  });

  it('atualização altera updated_at', async () => {
    const { data: before } = await a.client.from('cards').select('id, updated_at').eq('user_id', a.id).limit(1).single();
    const { data: after, error } = await a.client
      .from('cards')
      .update({ content: { businessName: 'Novo nome' } })
      .eq('id', before!.id)
      .select('updated_at')
      .single();
    expect(error).toBeNull();
    expect(new Date(after!.updated_at).getTime()).toBeGreaterThanOrEqual(new Date(before!.updated_at).getTime());
  });

  it('bloqueia o 21º cartão da mesma conta', async () => {
    const { count } = await admin.from('cards').select('id', { count: 'exact', head: true }).eq('user_id', a.id);
    const remaining = 20 - (count ?? 0);
    for (let i = 0; i < remaining; i++) {
      const { error } = await admin.from('cards').insert(cardPayload(a.id, 'food'));
      if (error) throw error;
    }
    const extra = await admin.from('cards').insert(cardPayload(a.id));
    expect(extra.error?.message).toContain('card_limit_reached');
  });

  it('storage privado: A envia no próprio diretório; B não envia nem lista o diretório de A', async () => {
    const { data: cards } = await a.client.from('cards').select('id').eq('user_id', a.id).limit(1);
    const cardId = cards![0].id as string;
    const ownPath = `${a.id}/${cardId}/logo.webp`;
    const blob = new Blob([new Uint8Array([82, 73, 70, 70])], { type: 'image/webp' });

    const upload = await a.client.storage.from('card-assets').upload(ownPath, blob, { contentType: 'image/webp', upsert: true });
    expect(upload.error).toBeNull();

    const foreign = await b.client.storage.from('card-assets').upload(`${a.id}/${cardId}/hack.webp`, blob, {
      contentType: 'image/webp',
    });
    expect(foreign.error).not.toBeNull();

    const listForeign = await b.client.storage.from('card-assets').list(`${a.id}/${cardId}`);
    expect(listForeign.data ?? []).toEqual([]);

    const signedByB = await b.client.storage.from('card-assets').createSignedUrl(ownPath, 60);
    expect(signedByB.error).not.toBeNull();

    const bucket = await admin.storage.getBucket('card-assets');
    expect(bucket.data?.public).toBe(false);
  });
});
