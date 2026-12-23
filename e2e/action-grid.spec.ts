import { expect, test, type Page } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, signInViaUi, uniqueEmail } from './helpers';

const GRID_MODELS = [
  { family: 'apetite', finish: 'brasa' },
  { family: 'pulso', finish: 'neon' },
  { family: 'cuidado', finish: 'sereno' },
  { family: 'atelie', finish: 'linho' },
  { family: 'rota-movel', finish: 'laranja' },
] as const;

interface GridReport {
  gridWidth: number;
  columns: number;
  rows: { count: number; widths: number[]; gap: number }[];
  wrapped: string[];
  buttons: number;
}

async function inspectGrid(page: Page): Promise<GridReport | null> {
  return page.evaluate(() => {
    const cover = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"]');
    const grid = cover?.querySelector<HTMLElement>('[class*="__actions"]');
    if (!cover || !grid) return null;
    const gridRect = grid.getBoundingClientRect();
    const style = getComputedStyle(grid);
    const columns = style.gridTemplateColumns.split(' ').filter(Boolean).length;
    const gap = parseFloat(style.columnGap || style.gap || '0') || 0;
    const rows = new Map<number, number[]>();
    const wrapped: string[] = [];
    const buttons = Array.from(grid.querySelectorAll<HTMLAnchorElement>('a'));
    for (const button of buttons) {
      const rect = button.getBoundingClientRect();
      const rowKey = Math.round(rect.top);
      rows.set(rowKey, [...(rows.get(rowKey) ?? []), Math.round(rect.width)]);
      const label = button.querySelector<HTMLElement>('[class*="actionlabel"], [class*="actionLabel"]');
      if (label) {
        const labelStyle = getComputedStyle(label);
        const lineHeight = parseFloat(labelStyle.lineHeight) || parseFloat(labelStyle.fontSize) * 1.2;
        const lines = Math.round(label.getBoundingClientRect().height / lineHeight);
        if (lines > 1) wrapped.push(`${label.textContent?.trim().slice(0, 24)}:${lines}`);
      }
    }
    return {
      gridWidth: Math.round(gridRect.width),
      columns,
      rows: Array.from(rows.values()).map((widths) => ({ count: widths.length, widths, gap: Math.round(gap) })),
      wrapped,
      buttons: buttons.length,
    };
  });
}

function gridProblems(report: GridReport, label: string): string[] {
  const problems: string[] = [];
  if (report.wrapped.length > 0) problems.push(`${label}: rótulo em 2+ linhas (${report.wrapped.join(', ')})`);
  for (const row of report.rows) {
    const total = row.widths.reduce((sum, width) => sum + width, 0) + row.gap * (row.count - 1);
    if (row.count === 1) {
      if (row.widths[0] < report.gridWidth - 3) {
        problems.push(`${label}: botão sozinho na linha com largura ${row.widths[0]}px (grade ${report.gridWidth}px) — buraco`);
      }
    } else if (row.count === 2) {
      if (Math.abs(total - report.gridWidth) > 4) {
        problems.push(`${label}: par desalinhado (${row.widths.join('+')} + gap ${row.gap} != ${report.gridWidth})`);
      }
    } else {
      problems.push(`${label}: ${row.count} botões na mesma linha`);
    }
  }
  return problems;
}

test.describe('Grade de ações — sem buracos e sem quebra de rótulo', () => {
  test.describe.configure({ mode: 'serial' });

  test('5 modelos de 2 colunas nos 3 presets e fixtures: toda linha preenchida, rótulos em 1 linha', async ({ page }) => {
    test.setTimeout(900_000);
    const failures: string[] = [];
    const queries = [
      ['padrão@amplo', ''],
      ['padrão@maior', '?scale=maior'],
      ['padrão@máximo', '?scale=maximo'],
      ['curto@amplo', '?fixture=short'],
      ['curto@maior', '?fixture=short&scale=maior'],
      ['curto@máximo', '?fixture=short&scale=maximo'],
      ['estresse@amplo', '?fixture=stress&scale=amplo'],
      ['estresse@máximo', '?fixture=stress&scale=maximo'],
      ['1 coluna (máximo)', '?fixture=short&scale=maximo&columns=1'],
    ] as const;

    for (const model of GRID_MODELS) {
      for (const [label, query] of queries) {
        await page.goto(`/render-sample/${model.family}/${model.finish}${query}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = await inspectGrid(page);
        const id = `${model.family}:${model.finish} ${label}`;
        if (!report) {
          failures.push(`${id}: grade de ações não encontrada`);
          continue;
        }
        failures.push(...gridProblems(report, id));
        if (query.includes('columns=1') && report.columns !== 1) {
          failures.push(`${id}: grade com ${report.columns} colunas (esperado 1)`);
        }
      }
    }
    expect(failures, `${failures.length} problema(s) na grade:\n${failures.join('\n')}`).toEqual([]);
  });

  test('amostras: 2 colunas explícitas nunca viram 1 coluna (inclusive com rótulo longo no Máximo)', async ({ page }) => {
    const queries = ['&scale=maximo', '&scale=maximo&fixture=stress'];
    for (const model of GRID_MODELS) {
      for (const query of queries) {
        await page.goto(`/render-sample/${model.family}/${model.finish}?columns=2${query}`, { waitUntil: 'load' });
        await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, { timeout: 30_000 });
        const report = await inspectGrid(page);
        expect(report, `${model.family}${query}`).not.toBeNull();
        expect(report!.columns, `${model.family}${query}: deve ficar em 2 colunas`).toBe(2);
        const single = await page
          .locator('.pdf-page[data-page-kind="cover"] [class*="__actions"][class*="--single"]')
          .count();
        expect(single, `${model.family}${query}: não pode ter classe --single`).toBe(0);
        const labelIssues = await page.evaluate(() => {
          const grid = document.querySelector<HTMLElement>('.pdf-page[data-page-kind="cover"] [class*="__actions"]');
          if (!grid) return ['grade ausente'];
          const issues: string[] = [];
          for (const link of Array.from(grid.querySelectorAll<HTMLAnchorElement>('a'))) {
            const label = link.querySelector<HTMLElement>('[class*="actionlabel"]');
            if (!label) continue;
            const style = getComputedStyle(label);
            const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.15;
            const lines = Math.round(label.getBoundingClientRect().height / lineHeight);
            if (lines > 2) issues.push(`"${label.textContent}" em ${lines} linhas`);
            if (label.scrollHeight > label.clientHeight + Math.max(4, lineHeight * 0.35)) {
              issues.push(`"${label.textContent}" cortado`);
            }
            const linkRect = link.getBoundingClientRect();
            const labelRect = label.getBoundingClientRect();
            if (labelRect.right > linkRect.right + 1.5) issues.push(`"${label.textContent}" vaza para fora do botão`);
          }
          return issues;
        });
        expect(labelIssues, `${model.family}${query}`).toEqual([]);
      }
    }
  });

  test('editor: escolher "2 colunas" muda a grade de verdade mesmo com rótulo longo no Máximo', async ({ page }) => {
    const admin = adminClient();
    const email = uniqueEmail('colunas-editor');
    const { data: userData, error } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Colunas Editor' },
    });
    expect(error).toBeNull();
    const userId = userData.user!.id;
    let cardId: string | null = null;
    try {
      const { data, error: cardError } = await admin
        .from('cards')
        .insert({
          user_id: userId,
          segment: 'digital',
          family_key: 'pulso',
          finish_key: 'neon',
          content: {
            businessName: 'Studio Íris',
            categoryLabel: 'Manicure & Estética',
            textScale: 'maximo',
            actionColumns: null,
            actions: [
              { type: 'whatsapp', enabled: true, label: 'Agendar no WhatsApp', value: '(11) 98765-4321' },
              { type: 'instagram', enabled: true, label: 'Ver Instagram', value: '@studio.iris' },
            ],
          },
        })
        .select('id')
        .single();
      expect(cardError).toBeNull();
      cardId = data!.id as string;

      await signInViaUi(page, email, TEST_PASSWORD);
      await page.goto(`/cartoes/${cardId}`);
      await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
      await page.getByRole('tab', { name: 'Botões' }).click();

      const twoColumns = page.getByRole('radio', { name: '2 colunas', exact: true });
      const oneColumn = page.getByRole('radio', { name: '1 coluna', exact: true });
      const previewActions = page.locator('.pdf-page[data-page-kind="cover"] [class*="__actions"]').first();

      // Padrão do modelo (null) ainda pode empilhar por causa do rótulo longo...
      await expect(previewActions).toHaveClass(/--single/);

      // ...mas a escolha explícita de 2 colunas é autoritativa.
      await twoColumns.click();
      await expect(twoColumns).toHaveAttribute('aria-checked', 'true');
      await expect(previewActions).not.toHaveClass(/--single/);
      const columns = await previewActions.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').filter(Boolean).length);
      expect(columns).toBe(2);

      await oneColumn.click();
      await expect(oneColumn).toHaveAttribute('aria-checked', 'true');
      await expect(previewActions).toHaveClass(/--single/);
    } finally {
      if (cardId) await admin.from('cards').delete().eq('id', cardId);
      await deleteUserCompletely(userId, email);
    }
  });

  test('seletor "Colunas dos botões" aparece só nos 5 modelos de grade', async ({ page }) => {
    const admin = adminClient();
    const email = uniqueEmail('colunas');
    const { data: userData, error } = await admin.auth.admin.createUser({
      email,
      password: TEST_PASSWORD,
      email_confirm: true,
      user_metadata: { full_name: 'Teste Colunas' },
    });
    expect(error).toBeNull();
    const userId = userData.user!.id;
    const cards: { id: string; family: string }[] = [];
    const cases = [
      ...GRID_MODELS.map((model) => ({ family: model.family, finish: model.finish, segment: model.family === 'apetite' ? 'food' : 'independent' })),
      { family: 'editorial', finish: 'marfim', segment: 'beauty' },
    ];
    try {
      for (const item of cases) {
        const { data, error: cardError } = await admin
          .from('cards')
          .insert({
            user_id: userId,
            segment: item.segment,
            family_key: item.family,
            finish_key: item.finish,
            content: { businessName: 'Teste Colunas' },
          })
          .select('id')
          .single();
        expect(cardError).toBeNull();
        cards.push({ id: data!.id as string, family: item.family });
      }
      await signInViaUi(page, email, TEST_PASSWORD);
      for (const card of cards) {
        await page.goto(`/cartoes/${card.id}`);
        await expect(page.locator('#editor-panel')).toBeVisible({ timeout: 30_000 });
        await page.getByRole('tab', { name: 'Botões' }).click();
        const selector = page.getByRole('radio', { name: '2 colunas', exact: true });
        if (card.family === 'editorial') await expect(selector).toHaveCount(0);
        else await expect(selector, card.family).toBeVisible();
      }
    } finally {
      for (const card of cards) await admin.from('cards').delete().eq('id', card.id);
      await deleteUserCompletely(userId, email);
    }
  });
});
