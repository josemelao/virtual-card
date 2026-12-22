import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import {
  TEST_PASSWORD,
  adminClient,
  deleteUserCompletely,
  ensureDirFor,
  findUserByEmail,
  inspectPdf,
  uniqueEmail,
} from './helpers';

const resultsDir = join(process.cwd(), 'test-results');
const authStatePath = join(resultsDir, '.auth', 'state.json');
const pdfOnePath = join(resultsDir, 'artifacts', 'cartao-1-pagina.pdf');
const pdfTwoPath = join(resultsDir, 'artifacts', 'cartao-com-catalogo.pdf');

test.describe.serial('Jornada completa do lojista', () => {
  const email = uniqueEmail('jornada');
  let userId: string | null = null;
  let cardId = '';
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async () => {
    mkdirSync(join(resultsDir, '.auth'), { recursive: true });
    ensureDirFor(pdfOnePath);
  });

  test.afterAll(async () => {
    await context?.close().catch(() => undefined);
    await deleteUserCompletely(userId, email);
  });

  test('cadastro gratuito leva ao painel vazio', async ({ browser }) => {
    context = await browser.newContext({
      baseURL: 'http://localhost:3000',
      viewport: { width: 1360, height: 900 },
      locale: 'pt-BR',
      acceptDownloads: true,
    });
    page = await context.newPage();

    await page.goto('/criar-conta');
    await expect(page.getByRole('heading', { level: 1, name: 'Crie seu cartão do bairro' })).toBeVisible();
    await page.getByLabel('Seu nome').fill('Marina Teste');
    await page.getByLabel('E-mail').fill(email);
    await page.getByLabel('Senha', { exact: true }).fill(TEST_PASSWORD);
    await page.locator('input[name="acceptTerms"]').check();
    await page.getByRole('button', { name: 'Criar minha conta grátis' }).click();

    await page.waitForURL(/\/cartoes$/, { timeout: 30_000 });
    await expect(page.getByRole('heading', { level: 1, name: 'Meus cartões' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Seu primeiro cartão começa com um modelo.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Criar meu primeiro cartão' })).toBeVisible();

    const user = await findUserByEmail(email);
    expect(user, 'usuário criado no Supabase Auth').toBeTruthy();
    userId = user!.id;

    await context.storageState({ path: authStatePath });
  });

  test('galeria cria o cartão e o editor salva, valida e gera PDF de 1 página', async () => {
    expect(existsSync(authStatePath), 'estado de autenticação salvo no teste anterior').toBe(true);
    await page.goto('/cartoes/novo');

    await expect(page.getByRole('heading', { level: 1, name: /Primeiro, para quem é o seu cartão/ })).toBeVisible();
    await page.getByRole('button', { name: /Beleza e estética/ }).click();

    const modelButtons = page.getByRole('button', { name: /^Ver modelo / });
    await expect(modelButtons).toHaveCount(18);

    await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Editorial' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Rosé', exact: true }).click();
    await dialog.getByRole('button', { name: 'Usar este modelo' }).click();

    await page.waitForURL(/\/cartoes\/[0-9a-f-]{36}$/, { timeout: 30_000 });
    cardId = new URL(page.url()).pathname.split('/').pop() ?? '';
    expect(cardId).toMatch(/^[0-9a-f-]{36}$/);

    // Editor aberto com a prévia ao vivo.
    await expect(page.getByRole('tab', { name: 'Modelo' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText('Prévia ao vivo')).toBeVisible();
    await expect(page.getByText(/Capa · 1 de 1/)).toBeVisible();
    await expect(page.getByRole('tab')).toHaveText(['Modelo', 'Identidade', 'Informações', 'Botões', 'Catálogo']);

    // Acabamentos aparecem só como paletas (sem nome cortado); o selecionado aparece no cabeçalho.
    await expect(page.getByRole('button', { name: /^Acabamento / })).toHaveCount(4);
    await expect(page.getByRole('button', { name: 'Acabamento Rosé' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Selecionado: Rosé')).toBeVisible();
    await page.getByRole('button', { name: 'Acabamento Marfim' }).click();
    await expect(page.getByText('Selecionado: Marfim')).toBeVisible();
    await page.getByRole('button', { name: 'Acabamento Rosé' }).click();
    await expect(page.getByText('Selecionado: Rosé')).toBeVisible();

    // Identidade
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await page.locator('#identity-name').fill('Studio Aurora');
    await page.locator('#identity-category').fill('Manicure & Estética');
    await page.locator('#identity-description').fill('Unhas e cílios com cuidado de verdade, no coração da Vila.');
    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });

    // Recarrega para provar que o autosave persistiu.
    await page.reload();
    await expect(page.getByText('Studio Aurora').first()).toBeVisible();
    await expect(page.locator('.pdf-preview-scaler').getByText('Studio Aurora').first()).toBeVisible();
    await page.getByRole('tab', { name: 'Identidade' }).click();
    await expect(page.locator('#identity-name')).toHaveValue('Studio Aurora');
    await expect(page.locator('#identity-category')).toHaveValue('Manicure & Estética');

    // Botões: por padrão só o WhatsApp vem ligado; Instagram e Localização começam desligados.
    await page.getByRole('tab', { name: 'Botões' }).click();
    await expect(page.getByRole('switch', { name: 'Ativar botão WhatsApp' })).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('switch', { name: 'Ativar botão Instagram' })).toHaveAttribute('aria-checked', 'false');
    await expect(page.getByRole('switch', { name: 'Ativar botão Localização' })).toHaveAttribute('aria-checked', 'false');

    // WhatsApp ainda vazio -> validação bloqueia o PDF e explica que botões desligados não entram.
    await page.getByRole('button', { name: /Baixar PDF/ }).click();
    const issuesDialog = page.getByRole('dialog', { name: /Falta pouco para gerar o PDF/ });
    await expect(issuesDialog).toBeVisible();
    await expect(issuesDialog.getByText(/Informe um número de telefone com DDD/)).toBeVisible();
    await expect(issuesDialog.getByText(/Todo botão ligado precisa estar preenchido/)).toBeVisible();
    await expect(issuesDialog.getByText(/Instagram/)).toHaveCount(0);
    await issuesDialog.getByRole('button', { name: 'Fechar', exact: true }).last().click();

    // Corrige WhatsApp e liga o Instagram (com valor válido).
    await page.locator('#action-whatsapp-value').fill('(11) 98765-4321');
    await page.getByRole('switch', { name: 'Ativar botão Instagram' }).click();
    await page.locator('#action-instagram-value').fill('@studio.aurora');
    await page.getByRole('tab', { name: 'Informações' }).click();
    await page.locator('#info-address').fill('Rua das Flores, 123 · Centro');
    await page.locator('#info-hours').fill('Seg a sáb · 9h às 19h');
    await page.locator('#info-notes').fill('Pix, débito e crédito em até 3x');
    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });

    // Prévia deve refletir o conteúdo.
    await expect(page.locator('.pdf-preview-scaler').getByText('Studio Aurora').first()).toBeVisible();

    // Baixa o PDF real.
    const downloadPromise = page.waitForEvent('download', { timeout: 90_000 });
    await page.getByRole('button', { name: /Baixar PDF/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('cartao-studio-aurora.pdf');
    await download.saveAs(pdfOnePath);
    expect(statSync(pdfOnePath).size).toBeGreaterThan(30_000);
    await expect(page.getByText(/PDF pronto! Agora é só enviar/)).toBeVisible();

    const pdf = await inspectPdf(pdfOnePath);
    expect(pdf.numPages).toBe(1);
    expect(pdf.pages[0].width).toBe(810);
    expect(pdf.pages[0].height).toBe(1440);
    expect(pdf.pages[0].text).toContain('Studio Aurora');
    // O CSS deixa a categoria em maiúsculas com espaçamento entre letras; normalizamos os espaços.
    expect(pdf.pages[0].text.replace(/\s+/g, '')).toContain('MANICURE&ESTÉTICA');
    expect(pdf.pages[0].linkUrls.some((url) => url.startsWith('https://wa.me/5511987654321?text='))).toBe(true);
    expect(pdf.pages[0].linkUrls).toContain('https://instagram.com/studio.aurora');
    expect(pdf.pages[0].linkUrls.some((url) => url.startsWith('https://www.google.com/maps/search/?api=1&query='))).toBe(true);
  });

  test('catálogo adiciona item com preço, atualiza a prévia e gera PDF com capa + catálogo', async () => {
    test.skip(!cardId, 'depende do cartão criado no teste anterior');
    await page.goto(`/cartoes/${cardId}`);
    await page.getByRole('tab', { name: 'Catálogo' }).click();

    await page.locator('#catalog-enabled').click();
    await expect(page.getByLabel('Nome da categoria')).toBeVisible();
    await page.getByLabel('Nome da categoria').fill('Unhas');
    await page.getByLabel('Nome do item').fill('Alongamento em gel');
    await page.getByLabel('Descrição').fill('Fibra de vidro, formato amendoado e acabamento impecável.');
    await page.getByLabel('Preço').fill('120,00');
    await page.getByLabel('Preço').press('Tab');
    await expect(page.getByLabel('Preço')).toHaveValue('R$ 120,00');

    // Segunda categoria para exercitar o catálogo.
    await page.getByRole('button', { name: 'Adicionar categoria' }).click();
    const categoryInputs = page.getByLabel('Nome da categoria');
    const itemInputs = page.getByLabel('Nome do item');
    await expect(categoryInputs).toHaveCount(2);
    await categoryInputs.nth(1).fill('Combos');
    await itemInputs.nth(1).fill('Combo mãos + pés');
    await itemInputs.nth(1).scrollIntoViewIfNeeded();
    await page.getByLabel('Preço').nth(1).fill('150,00');

    await expect(page.getByText(/Salvo às|Tudo salvo/)).toBeVisible({ timeout: 15_000 });
    // Prévia agora tem 2 páginas (capa + catálogo).
    await expect(page.getByText(/Capa · 1 de 2/)).toBeVisible();

    // Pode baixar sem pendências.
    const downloadPromise = page.waitForEvent('download', { timeout: 90_000 });
    await page.getByRole('button', { name: /Baixar PDF/ }).click();
    const download = await downloadPromise;
    await download.saveAs(pdfTwoPath);

    const pdf = await inspectPdf(pdfTwoPath);
    expect(pdf.numPages).toBe(2);
    expect(pdf.pages[0].linkDests).toContain('catalog-p-1');
    expect(pdf.pages[1].width).toBe(810);
    expect(pdf.pages[1].height).toBe(1440);
    expect(pdf.pages[1].text).toContain('Alongamento em gel');
    expect(pdf.pages[1].text).toContain('R$ 120,00');
    expect(pdf.pages[1].text).toContain('Combo mãos + pés');
    const itemLinks = pdf.pages[1].linkUrls.filter((url) => url.startsWith('https://wa.me/5511987654321?text='));
    expect(itemLinks.length).toBe(2);
    expect(decodeURIComponent(itemLinks[0])).toContain('Gostaria de agendar: Alongamento em gel (R$ 120,00).');
  });

  test('painel mostra o cartão, duplica e exclui a cópia', async () => {
    test.skip(!cardId, 'depende do cartão criado no teste anterior');
    await page.goto('/cartoes');
    await expect(page.getByRole('heading', { level: 2, name: 'Studio Aurora', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Editar Studio Aurora' }).first()).toBeVisible();

    // O card "Criar outro cartão" acompanha só a altura do preview (9:16), não a do cartão inteiro.
    const coverBox = await page.locator('article[aria-label="Studio Aurora"]').first().locator('[data-card-cover]').boundingBox();
    const newTileBox = await page.getByRole('link', { name: /Criar outro cartão/ }).boundingBox();
    expect(coverBox && newTileBox).toBeTruthy();
    expect(Math.abs(newTileBox!.height - coverBox!.height)).toBeLessThanOrEqual(2);
    expect(newTileBox!.width / newTileBox!.height).toBeGreaterThan(0.54);
    expect(newTileBox!.width / newTileBox!.height).toBeLessThan(0.58);

    await page.getByRole('button', { name: 'Duplicar Studio Aurora', exact: true }).click();
    await expect(page.getByText(/Cópia criada!/)).toBeVisible({ timeout: 15_000 });
    const copyHeading = page.getByRole('heading', { level: 2, name: 'Studio Aurora (cópia)', exact: true });
    await expect(copyHeading).toBeVisible({ timeout: 15_000 });

    await page.getByRole('button', { name: 'Excluir Studio Aurora (cópia)', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: /Excluir “Studio Aurora \(cópia\)”/ })).toBeVisible();
    await dialog.getByRole('button', { name: 'Excluir cartão' }).click();
    await expect(page.getByText('Cartão excluído.')).toBeVisible({ timeout: 15_000 });
    await expect(copyHeading).toHaveCount(0, { timeout: 15_000 });
    await expect(page.getByRole('heading', { level: 2, name: 'Studio Aurora', exact: true })).toBeVisible();
  });

  test('conta atualiza o nome e exclui a conta com confirmação', async () => {
    test.skip(!userId, 'depende do usuário criado no primeiro teste');
    await page.goto('/conta');
    await expect(page.getByRole('heading', { level: 1, name: 'Tudo certo por aqui' })).toBeVisible();

    // Pedir link de alteração de senha estando logado mostra confirmação na própria página de conta.
    await page.getByRole('button', { name: 'Enviar link de senha' }).click();
    await page.waitForURL(/\/conta\?senha=enviada$/, { timeout: 15_000 });
    await expect(page.getByRole('status').filter({ hasText: /Enviamos um link para/ })).toBeVisible();

    await page.locator('#account-name').fill('Marina Atualizada');
    await page.getByRole('button', { name: 'Salvar nome' }).click();
    await expect(page.getByText('Nome atualizado.')).toBeVisible();

    await page.locator('#delete-confirmation').fill('EXCLUIR');
    await page.getByRole('button', { name: 'Excluir minha conta definitivamente' }).click();
    await page.waitForURL((url) => url.pathname === '/', { timeout: 30_000 });
    await expect(page.getByRole('heading', { level: 1, name: /Seu negócio na tela de quem importa/ })).toBeVisible();

    // A conta não existe mais no Supabase Auth (e os cartões caíram por cascade).
    const user = await findUserByEmail(email);
    expect(user).toBeNull();
    const admin = adminClient();
    const { data: cards } = await admin.from('cards').select('id').eq('user_id', userId!);
    expect(cards ?? []).toEqual([]);
    userId = null;
  });
});
