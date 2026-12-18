import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createCardRecord, deleteCardRecord } from '@/features/cards/data';
import { createEmptyContent } from '@/features/cards/defaults';
import {
  InvalidSlugError,
  SlugTakenError,
  deletePublication,
  findPublicationBySlug,
  getPublicationForCard,
  isSlugTaken,
  listPublicationSummaries,
  upsertPublication,
} from '@/features/publications/data';

const envPath = fileURLToPath(new URL('../../.env.local', import.meta.url));
if (existsSync(envPath)) process.loadEnvFile(envPath);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const service = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

const run = Date.now().toString(36);
const password = 'SenhaForte123!';
const createdUserIds: string[] = [];

interface TestUser {
  id: string;
  email: string;
  client: SupabaseClient;
}

async function makeUser(label: string): Promise<TestUser> {
  const email = `pub-${label}-${run}@example.com`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: `Publicação ${label}` },
  });
  if (error || !data.user) throw error ?? new Error('createUser falhou');
  createdUserIds.push(data.user.id);
  const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } }) as SupabaseClient;
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;
  return { id: data.user.id, email, client };
}

async function makeCard(user: TestUser, name: string, segment: 'beauty' | 'services' | 'food' = 'beauty') {
  const content = createEmptyContent(segment);
  content.businessName = name;
  content.actions = content.actions.map((action) =>
    action.type === 'whatsapp' ? { ...action, value: '(11) 98765-4321' } : action.type === 'instagram' || action.type === 'location' ? { ...action, enabled: false } : action,
  );
  content.address = '';
  return createCardRecord(user.client, user.id, { segment, familyKey: 'editorial', finishKey: 'marfim', content });
}

describe('publicações de cartões (Supabase local)', () => {
  let a: TestUser;
  let b: TestUser;
  let cardA: Awaited<ReturnType<typeof makeCard>>;
  let cardA2: Awaited<ReturnType<typeof makeCard>>;
  let cardB: Awaited<ReturnType<typeof makeCard>>;

  beforeAll(async () => {
    a = await makeUser('a');
    b = await makeUser('b');
    cardA = await makeCard(a, 'Studio Aurora');
    cardA2 = await makeCard(a, 'Segundo Cartão', 'services');
    cardB = await makeCard(b, 'Oficina Beta', 'services');
  });

  afterAll(async () => {
    for (const id of createdUserIds) {
      await admin.auth.admin.deleteUser(id).catch(() => undefined);
    }
  });

  it('o dono publica o próprio cartão e a página pública é lida pelo slug via admin', async () => {
    const published = await upsertPublication(a.client, {
      cardId: cardA.id,
      userId: a.id,
      slug: 'studio-aurora',
      segment: cardA.segment,
      familyKey: cardA.familyKey,
      finishKey: cardA.finishKey,
      content: cardA.content,
    });
    expect(published.slug).toBe('studio-aurora');
    expect(published.content.businessName).toBe('Studio Aurora');

    const own = await getPublicationForCard(a.client, a.id, cardA.id);
    expect(own?.slug).toBe('studio-aurora');

    const publicView = await findPublicationBySlug(admin, 'studio-aurora');
    expect(publicView?.cardId).toBe(cardA.id);
    expect(publicView?.userId).toBe(a.id);
    expect(publicView?.content.businessName).toBe('Studio Aurora');

    // Busca normaliza o endereço e ignora maiúsculas/acentos; endereço inválido não encontra nada.
    expect((await findPublicationBySlug(admin, 'STUDIO-AURORA'))?.cardId).toBe(cardA.id);
    expect(await findPublicationBySlug(admin, 'ab')).toBeNull();
    expect(await findPublicationBySlug(admin, 'nao-existe')).toBeNull();
  });

  it('outro usuário não enxerga, não altera, não exclui e não publica no cartão alheio', async () => {
    const listB = await listPublicationSummaries(b.client, b.id);
    expect(listB).toEqual([]);
    expect(await getPublicationForCard(b.client, b.id, cardA.id)).toBeNull();

    const read = await b.client.from('card_publications').select('*').eq('card_id', cardA.id);
    expect(read.data ?? []).toEqual([]);

    const update = await b.client.from('card_publications').update({ slug: 'tomado' }).eq('card_id', cardA.id).select();
    expect(update.data ?? []).toEqual([]);

    const remove = await b.client.from('card_publications').delete().eq('card_id', cardA.id).select();
    expect(remove.data ?? []).toEqual([]);

    await expect(deletePublication(b.client, b.id, cardA.id)).resolves.toBeUndefined();
    expect((await getPublicationForCard(a.client, a.id, cardA.id))?.slug).toBe('studio-aurora');

    // Mesmo informando o próprio user_id, o trigger deriva o dono do cartão e a RLS recusa.
    await expect(
      upsertPublication(b.client, {
        cardId: cardA.id,
        userId: b.id,
        slug: 'tentativa-b',
        segment: cardA.segment,
        familyKey: cardA.familyKey,
        finishKey: cardA.finishKey,
        content: cardA.content,
      }),
    ).rejects.toBeTruthy();
    expect(await findPublicationBySlug(admin, 'tentativa-b')).toBeNull();
  });

  it('cliente anônimo não consegue ler publicações nem cartões diretamente', async () => {
    const anonClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
    const publications = await anonClient.from('card_publications').select('*');
    expect(publications.data ?? []).toEqual([]);
    expect(publications.error).not.toBeNull();

    const cards = await anonClient.from('cards').select('*');
    expect(cards.data ?? []).toEqual([]);
  });

  it('endereço é único entre cartões e entre usuários; inválidos e reservados são recusados', async () => {
    await expect(
      upsertPublication(a.client, {
        cardId: cardA2.id,
        userId: a.id,
        slug: 'studio-aurora',
        segment: cardA2.segment,
        familyKey: cardA2.familyKey,
        finishKey: cardA2.finishKey,
        content: cardA2.content,
      }),
    ).rejects.toBeInstanceOf(SlugTakenError);

    await expect(
      upsertPublication(b.client, {
        cardId: cardB.id,
        userId: b.id,
        slug: 'studio-aurora',
        segment: cardB.segment,
        familyKey: cardB.familyKey,
        finishKey: cardB.finishKey,
        content: cardB.content,
      }),
    ).rejects.toBeInstanceOf(SlugTakenError);

    for (const bad of ['ab', 'api', 'admin', '!!!']) {
      await expect(
        upsertPublication(a.client, {
          cardId: cardA2.id,
          userId: a.id,
          slug: bad,
          segment: cardA2.segment,
          familyKey: cardA2.familyKey,
          finishKey: cardA2.finishKey,
          content: cardA2.content,
        }),
      ).rejects.toBeInstanceOf(InvalidSlugError);
    }

    // O próprio cartão pode regravar o mesmo endereço (atualização).
    const sameSlug = await upsertPublication(a.client, {
      cardId: cardA.id,
      userId: a.id,
      slug: 'studio-aurora',
      segment: cardA.segment,
      familyKey: cardA.familyKey,
      finishKey: cardA.finishKey,
      content: { ...cardA.content, businessName: 'Studio Aurora Atualizado' },
    });
    expect(sameSlug.slug).toBe('studio-aurora');

    expect(await isSlugTaken(admin, 'studio-aurora', cardA.id)).toBe(false);
    expect(await isSlugTaken(admin, 'studio-aurora', cardA2.id)).toBe(true);
    expect(await isSlugTaken(admin, 'livre-123')).toBe(false);
  });

  it('o dono atualiza o snapshot, troca o endereço e o antigo deixa de existir', async () => {
    const updated = await upsertPublication(a.client, {
      cardId: cardA2.id,
      userId: a.id,
      slug: 'oficina-do-ze',
      segment: cardA2.segment,
      familyKey: cardA2.familyKey,
      finishKey: 'rosa',
      content: { ...cardA2.content, businessName: 'Oficina do Zé' },
    });
    expect(updated.slug).toBe('oficina-do-ze');
    expect(updated.finishKey).toBe('rosa');

    const changedSlug = await upsertPublication(a.client, {
      cardId: cardA2.id,
      userId: a.id,
      slug: 'oficina-ze-novo',
      segment: cardA2.segment,
      familyKey: cardA2.familyKey,
      finishKey: 'rosa',
      content: updated.content,
    });
    expect(changedSlug.slug).toBe('oficina-ze-novo');
    expect(await findPublicationBySlug(admin, 'oficina-do-ze')).toBeNull();
    expect((await findPublicationBySlug(admin, 'oficina-ze-novo'))?.cardId).toBe(cardA2.id);

    const summaries = await listPublicationSummaries(a.client, a.id);
    expect(summaries.map((item) => item.cardId).sort()).toEqual([cardA.id, cardA2.id].sort());
  });

  it('despublicar remove o link e excluir o cartão remove a publicação em cascata', async () => {
    await deletePublication(a.client, a.id, cardA2.id);
    expect(await findPublicationBySlug(admin, 'oficina-ze-novo')).toBeNull();
    expect(await getPublicationForCard(a.client, a.id, cardA2.id)).toBeNull();

    // Publica de novo e exclui o cartão: a linha da publicação cai junto.
    await upsertPublication(a.client, {
      cardId: cardA2.id,
      userId: a.id,
      slug: 'oficina-ze-novo',
      segment: cardA2.segment,
      familyKey: cardA2.familyKey,
      finishKey: cardA2.finishKey,
      content: cardA2.content,
    });
    expect(await findPublicationBySlug(admin, 'oficina-ze-novo')).toBeTruthy();
    await deleteCardRecord(a.client, a.id, cardA2.id);
    expect(await findPublicationBySlug(admin, 'oficina-ze-novo')).toBeNull();
    const remaining = await admin.from('card_publications').select('card_id').eq('card_id', cardA2.id);
    expect(remaining.data ?? []).toEqual([]);
  });

  it('excluir o usuário remove as publicações restantes', async () => {
    const c = await makeUser('c');
    const cardC = await makeCard(c, 'Café Gama', 'food');
    await upsertPublication(c.client, {
      cardId: cardC.id,
      userId: c.id,
      slug: 'cafe-gama',
      segment: cardC.segment,
      familyKey: cardC.familyKey,
      finishKey: cardC.finishKey,
      content: cardC.content,
    });
    expect(await findPublicationBySlug(admin, 'cafe-gama')).toBeTruthy();

    await admin.auth.admin.deleteUser(c.id);
    expect(await findPublicationBySlug(admin, 'cafe-gama')).toBeNull();
  });

  // Mantém cardB e cardA vivos até aqui para os testes de unicidade above.
  it('cartão de B continua sem publicação após as tentativas negadas', async () => {
    expect(await getPublicationForCard(b.client, b.id, cardB.id)).toBeNull();
    expect((await getPublicationForCard(a.client, a.id, cardA.id))?.slug).toBe('studio-aurora');
  });
});
