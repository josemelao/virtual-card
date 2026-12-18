import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import {
  TEST_PASSWORD,
  adminClient,
  deleteUserCompletely,
  findUserByEmail,
  signInViaUi,
  uniqueEmail,
} from './helpers';

const artifactsDir = join(process.cwd(), 'test-results', 'artifacts');

async function waitSaved(page: Page) {
  await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });
}

test.describe('Versão web pública — publicar, abrir no celular, atualizar e despublicar', () => {
  test.use({ viewport: { width: 1360, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });

  let email = '';
  let userId: string | null = null;

  test.beforeAll(async () => {
    mkdirSync(artifactsDir, { recursive: true });
  });

  test.afterAll(async () => {
    const user = userId ? null : await findUserByEmail(email);
    await deleteUserCompletely(userId ?? user?.id, email);
  });

  test('fluxo completo do lojista e da página pública no celular', async ({ page, browser }) => {
    test.setTimeout(240_000);

    // Conta confirmada + um segundo cartão com o endereço "ocupado" já publicado (para testar conflito de slug).
    const admin = adminClient();
    email = uniqueEmail('web');
    const { data: created, error: userError } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Marina Web' },
    });
    expect(userError).toBeNull();
    userId = created.user!.id;

    const { data: takenCard, error: takenCardError } = await admin
      .from('cards')
      .insert({ user_id: userId, segment: 'beauty', family_key: 'editorial', finish_key: 'marfim', content: { businessName: 'Endereço Ocupado' } })
      .select('id')
      .single();
    expect(takenCardError).toBeNull();
    const { error: takenPubError } = await admin.from('card_publications').insert({
      card_id: takenCard!.id,
      user_id: userId,
      slug: 'ocupado',
      segment: 'beauty',
      family_key: 'editorial',
      finish_key: 'marfim',
      content: {},
    });
    expect(takenPubError).toBeNull();

    await signInViaUi(page, email, TEST_PASSWORD);

    // ---------------------------------------------------------------- criar cartão
    await page.goto('/cartoes/novo');
    await page.getByRole('button', { name: /Beleza e estética/ }).click();
    await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Usar este modelo' }).click();
    await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });
    const cardId = new URL(page.url()).pathname.split('/').pop()!;

    await page.getByRole('tab', { name: 'Identidade' }).click();
    await page.locator('#identity-name').fill('Studio Aurora');
    await page.locator('#identity-category').fill('Manicure & Estética');
    await page.locator('#identity-description').fill('Unhas e cílios com cuidado de verdade, no coração da Vila.');

    await page.getByRole('tab', { name: 'Botões' }).click();
    await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');
    await page.getByRole('switch', { name: 'Ativar botão Instagram' }).click();
    await page.locator('#action-instagram-value').fill('@studio.aurora');
    await page.getByRole('switch', { name: 'Ativar botão Localização' }).click();

    await page.getByRole('tab', { name: 'Informações' }).click();
    await page.locator('#info-address').fill('Rua das Flores, 123 · Centro');
    await page.locator('#info-hours').fill('Seg a sáb · 9h às 19h');
    await page.locator('#info-notes').fill('Pix, débito e crédito em até 3x');

    await page.getByRole('tab', { name: 'Catálogo' }).click();
    await page.locator('#catalog-enabled').click();
    await page.getByLabel('Nome da categoria').fill('Unhas');
    await page.getByLabel('Nome do item').fill('Alongamento em gel');
    await page.getByLabel('Descrição').fill('Fibra de vidro, formato amendoado e acabamento impecável.');
    await page.getByLabel('Preço').fill('120,00');
    await page.getByLabel('Preço').press('Tab');
    await expect(page.getByLabel('Preço')).toHaveValue('R$ 120,00');

    await page.getByRole('button', { name: 'Adicionar categoria' }).click();
    await page.getByLabel('Nome da categoria').nth(1).fill('Combos');
    await page.getByLabel('Nome do item').nth(1).fill('Combo mãos + pés');
    await page.getByLabel('Descrição').nth(1).fill('Esmaltação em gel nas mãos e nos pés com desconto.');
    await page.getByLabel('Preço').nth(1).fill('150,00');
    await page.getByLabel('Preço').nth(1).press('Tab');
    await waitSaved(page);

    // ---------------------------------------------------------------- publicar
    await page.getByRole('button', { name: 'Publicar link do cartão', exact: true }).click();
    let dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Publicar link do cartão' })).toBeVisible();

    const slugInput = dialog.locator('#share-slug');
    await expect(slugInput).toHaveValue('studio-aurora');
    await expect(dialog.getByText('Endereço disponível')).toBeVisible({ timeout: 15_000 });

    // Endereço já usado por outro cartão: bloqueia e avisa.
    await slugInput.fill('ocupado');
    await expect(dialog.getByText('Esse endereço já está em uso. Tente outro.')).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole('button', { name: 'Publicar página' })).toBeDisabled();

    // Volta para o endereço livre e publica.
    await slugInput.fill('Studio Aurora');
    await expect(slugInput).toHaveValue('studio-aurora');
    await expect(dialog.getByText('Endereço disponível')).toBeVisible({ timeout: 15_000 });
    await dialog.getByRole('button', { name: 'Publicar página' }).click();

    await expect(page.getByText('Página publicada! O link já está no ar.')).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByText('Página publicada', { exact: true })).toBeVisible();
    await expect(dialog.getByText('http://localhost:3000/c/studio-aurora')).toBeVisible();
    await expect(dialog.getByText('A página no ar está com a versão mais recente do cartão.')).toBeVisible();

    // Copiar link e compartilhar no WhatsApp.
    await dialog.getByRole('button', { name: 'Copiar link', exact: true }).click();
    await expect(page.getByText('Link copiado!').first()).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe('http://localhost:3000/c/studio-aurora');
    const openLink = dialog.getByRole('link', { name: 'Abrir página' });
    await expect(openLink).toHaveAttribute('href', 'http://localhost:3000/c/studio-aurora');
    await expect(openLink).toHaveAttribute('target', '_blank');
    const waShare = dialog.getByRole('link', { name: /Compartilhar no WhatsApp/ });
    const waShareHref = decodeURIComponent((await waShare.getAttribute('href')) ?? '');
    expect(waShareHref).toContain('https://wa.me/?text=');
    expect(waShareHref).toContain('Studio Aurora');
    expect(waShareHref).toContain('http://localhost:3000/c/studio-aurora');
    await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    // ---------------------------------------------------------------- página pública no celular (sem login)
    const publicContext = await browser.newContext({
      baseURL: 'http://localhost:3000',
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
      locale: 'pt-BR',
    });
    const publicPage = await publicContext.newPage();

    const response = await publicPage.goto('/c/studio-aurora', { waitUntil: 'load' });
    expect(response?.status()).toBe(200);
    await expect(publicPage.locator('.wc-name')).toHaveText('Studio Aurora');
    await expect(publicPage.getByText('Manicure & Estética', { exact: true })).toBeVisible();
    await expect(publicPage.locator('.wc-heroFallback')).toContainText('SA');

    // Metadados / prévia no WhatsApp.
    await expect(publicPage).toHaveTitle(/Studio Aurora — Manicure & Estética/);
    const ogTitle = await publicPage.locator('meta[property="og:title"]').getAttribute('content');
    expect(ogTitle).toContain('Studio Aurora');
    const ogImage = await publicPage.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toContain('/c/studio-aurora/opengraph-image');
    const canonical = await publicPage.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toMatch(/\/c\/studio-aurora$/);

    // Imagem Open Graph gerada no servidor.
    const ogResponse = await publicContext.request.get('/c/studio-aurora/opengraph-image');
    expect(ogResponse.status()).toBe(200);
    expect(ogResponse.headers()['content-type']).toContain('image/png');
    const ogBytes = await ogResponse.body();
    expect(ogBytes.length).toBeGreaterThan(5_000);
    writeFileSync(join(artifactsDir, 'og-studio-aurora.png'), ogBytes);

    // Página em slides: começa na capa; com 2 categorias a sequência é capa → sumário → 1 página por categoria.
    const pagerLabel = publicPage.locator('.wc-pagerLabel');
    await expect(pagerLabel).toHaveText('Capa · 1 de 4');

    // Botões são links HTML de verdade (não dependem de leitor de PDF).
    const whatsapp = publicPage.locator('.wc-action[data-action="whatsapp"]');
    await expect(whatsapp).toBeVisible();
    const waHref = (await whatsapp.getAttribute('href')) ?? '';
    expect(waHref).toContain('https://wa.me/5511987654321?text=');
    expect(decodeURIComponent(waHref)).toContain('Studio Aurora');
    await expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(waHref).toMatch(/^https:/);
    await expect(publicPage.locator('.wc-action[data-action="instagram"]')).toHaveAttribute('href', 'https://instagram.com/studio.aurora');
    await expect(publicPage.locator('.wc-action[data-action="location"]')).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search/);

    // Tamanho de toque confortável no celular.
    for (const locator of [whatsapp, publicPage.locator('.wc-action[data-action="instagram"]'), publicPage.locator('.wc-action--catalog')]) {
      const box = await locator.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(52);
    }

    // Informações ficam na capa.
    await expect(publicPage.getByText('Rua das Flores, 123 · Centro')).toBeVisible();

    // CTA "Ver serviços" abre o sumário (sem mudar a URL/âncora) e cada categoria tem sua própria página.
    const catalogCta = publicPage.locator('.wc-action--catalog');
    await expect(catalogCta).toBeVisible();
    expect(await catalogCta.evaluate((el) => el.tagName)).toBe('BUTTON');
    await catalogCta.click();
    await expect(publicPage.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'index');
    await expect(pagerLabel).toHaveText('Sumário · 2 de 4');
    await expect(publicPage).toHaveURL(/\/c\/studio-aurora$/);
    await expect(publicPage.getByRole('heading', { name: 'Serviços', exact: true })).toBeVisible();

    const indexItems = publicPage.locator('.wc-indexItem');
    await expect(indexItems).toHaveCount(2);
    await expect(indexItems.nth(0)).toContainText('Unhas');
    await expect(indexItems.nth(1)).toContainText('Combos');

    await indexItems.filter({ hasText: 'Unhas' }).click();
    await expect(publicPage.locator('[data-web-card]')).toHaveAttribute('data-page-kind', 'catalog');
    await expect(pagerLabel).toHaveText('Catálogo · 3 de 4');
    await expect(publicPage).toHaveURL(/\/c\/studio-aurora$/);

    const chips = publicPage.locator('.wc-chip');
    await expect(chips).toHaveCount(2);
    await expect(chips.nth(0)).toContainText('Unhas');
    await expect(chips.nth(1)).toContainText('Combos');
    await expect(chips.nth(0)).toHaveAttribute('aria-current', 'true');
    await expect(chips.nth(1)).not.toHaveAttribute('aria-current', 'true');

    // Itens, preços e botões de pedido/agendamento (um item na página de cada categoria).
    await expect(publicPage.locator('.wc-item')).toHaveCount(1);
    const firstItem = publicPage.locator('.wc-item').first();
    await expect(firstItem.locator('.wc-itemName')).toHaveText('Alongamento em gel');
    await expect(firstItem.locator('.wc-itemPrice')).toHaveText('R$ 120,00');
    const firstItemCta = firstItem.locator('.wc-itemCta');
    await expect(firstItemCta).toContainText('Agendar');
    await expect(firstItemCta).not.toContainText('no WhatsApp');
    await expect(firstItemCta).toHaveAttribute('aria-label', /Agendar Alongamento em gel pelo WhatsApp/);
    const itemHref = (await firstItemCta.getAttribute('href')) ?? '';
    expect(itemHref).toContain('https://wa.me/5511987654321?text=');
    expect(decodeURIComponent(itemHref)).toContain('Gostaria de agendar: Alongamento em gel (R$ 120,00).');
    await expect(firstItemCta).toHaveAttribute('target', '_blank');

    // Categorias têm âncoras reais; o chip de Combos leva à página própria de Combos.
    const combosChip = chips.filter({ hasText: 'Combos' });
    await combosChip.click();
    await expect(pagerLabel).toHaveText('Catálogo · 4 de 4');
    await expect(publicPage).toHaveURL(/\/c\/studio-aurora$/);
    const combosSection = publicPage.locator('.wc-cat').filter({ hasText: 'Combos' });
    await expect(combosSection).toBeVisible();
    await expect(combosSection).toHaveAttribute('id', /^wc-cat-/);
    await expect(chips.filter({ hasText: 'Combos' })).toHaveAttribute('aria-current', 'true');
    await expect(publicPage.locator('.wc-item')).toHaveCount(1);
    await expect(publicPage.locator('.wc-itemPrice')).toHaveText('R$ 150,00');

    // Navegação entre páginas: anterior percorre categoria → sumário → capa; próxima avança.
    await publicPage.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Catálogo · 3 de 4');
    await publicPage.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Sumário · 2 de 4');
    await publicPage.getByRole('button', { name: 'Página anterior' }).click();
    await expect(pagerLabel).toHaveText('Capa · 1 de 4');
    await expect(publicPage.locator('.wc-name')).toBeVisible();
    await publicPage.keyboard.press('ArrowRight');
    await expect(pagerLabel).toHaveText('Sumário · 2 de 4');
    await expect(publicPage.locator('[data-web-card]')).toHaveAttribute('data-direction', 'next');

    await publicContext.close();

    // ---------------------------------------------------------------- painel mostra o link publicado
    await page.goto('/cartoes');
    const pill = page.locator('a[href="/c/studio-aurora"]');
    await expect(pill).toBeVisible();
    await expect(pill).toContainText('/c/studio-aurora');
    await page.getByRole('button', { name: 'Copiar link público de Studio Aurora', exact: true }).click();
    await expect(page.getByText('Link copiado!').first()).toBeVisible();

    // ---------------------------------------------------------------- editar rascunho não muda a página no ar
    await page.getByRole('link', { name: 'Editar Studio Aurora', exact: true }).click();
    await page.waitForURL(new RegExp(`/cartoes/${cardId}$`));
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await page.locator('#identity-name').fill('Studio Aurora Prime');
    await waitSaved(page);

    const publicContext2 = await browser.newContext({ baseURL: 'http://localhost:3000', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const publicPage2 = await publicContext2.newPage();
    await publicPage2.goto('/c/studio-aurora');
    // Snapshot: a página no ar ainda mostra o nome antigo.
    await expect(publicPage2.locator('.wc-name')).toHaveText('Studio Aurora');

    await page.getByRole('button', { name: 'Link publicado — compartilhar ou atualizar', exact: true }).click();
    dialog = page.getByRole('dialog');
    await expect(dialog.getByText('Você alterou o cartão depois de publicar.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Atualizar página publicada' }).click();
    await expect(page.getByText('Página atualizada! O link já mostra a versão mais recente.')).toBeVisible({ timeout: 20_000 });
    await expect(dialog.getByText('A página no ar está com a versão mais recente do cartão.')).toBeVisible();

    // Agora a página pública reflete a atualização.
    await publicPage2.goto('/c/studio-aurora');
    await expect(publicPage2.locator('.wc-name')).toHaveText('Studio Aurora Prime');
    await expect(publicPage2).toHaveTitle(/Studio Aurora Prime/);

    // ---------------------------------------------------------------- despublicar
    await dialog.getByRole('button', { name: 'Despublicar página', exact: true }).click();
    await expect(dialog.getByText('Tirar a página do ar? O link deixa de funcionar para os seus clientes.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Despublicar', exact: true }).click();
    await expect(page.getByText('Página despublicada. O link deixou de funcionar.')).toBeVisible({ timeout: 15_000 });
    await expect(dialog.getByRole('heading', { name: 'Publicar link do cartão' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Fechar', exact: true }).click();

    // Link deixa de existir (404) e nada de vazar rascunho.
    const gone = await publicPage2.goto('/c/studio-aurora');
    expect(gone?.status()).toBe(404);
    await expect(publicPage2.getByRole('heading', { name: /Essa página saiu para passear no bairro/ })).toBeVisible();
    const ogGone = await publicContext2.request.get('/c/studio-aurora/opengraph-image');
    expect(ogGone.status()).toBe(404);

    // Endereço nunca publicado também devolve 404.
    const never = await publicPage2.goto('/c/nunca-publicado');
    expect(never?.status()).toBe(404);

    await publicContext2.close();

    // ---------------------------------------------------------------- painel não mostra mais o selo/link
    await page.goto('/cartoes');
    await expect(page.locator('a[href="/c/studio-aurora"]')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: 'Studio Aurora Prime', exact: true })).toBeVisible();

    // Excluir o cartão continua funcionando com a publicação removida em cascata.
    const remaining = await admin.from('card_publications').select('card_id').eq('card_id', cardId);
    expect(remaining.data ?? []).toEqual([]);
  });
});
