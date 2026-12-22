import { expect, test } from '@playwright/test';
import { TEST_PASSWORD, adminClient, deleteUserCompletely, signInViaUi, uniqueEmail } from './helpers';

async function createUserAndSignIn(page: import('@playwright/test').Page) {
  const admin = adminClient();
  const email = uniqueEmail('motion');
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: 'Teste Movimento' },
  });
  if (error || !data.user) throw error ?? new Error('createUser failed');
  await signInViaUi(page, email, TEST_PASSWORD);
  return { userId: data.user.id, email };
}

test.describe('Movimento e feedback visual', () => {
  test('diálogo abre com animação e overlay com fade; reduced motion desliga', async ({ page }) => {
    const user = await createUserAndSignIn(page);
    try {
      await page.goto('/cartoes/novo');
      await page.getByRole('button', { name: /Beleza e estética/ }).click();
      await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();

      const styles = await page.evaluate(() => {
        const content = document.querySelector<HTMLElement>('[role="dialog"]');
        const overlay = document.querySelector<HTMLElement>('.ui-overlay');
        return {
          dialogAnimation: content ? getComputedStyle(content).animationName : 'missing',
          overlayAnimation: overlay ? getComputedStyle(overlay).animationName : 'missing',
        };
      });
      expect(styles.dialogAnimation).not.toBe('none');
      expect(styles.dialogAnimation).not.toBe('missing');
      expect(styles.overlayAnimation).not.toBe('none');
      expect(styles.overlayAnimation).not.toBe('missing');

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await page.getByRole('button', { name: 'Ver modelo Editorial' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const reduced = await page.evaluate(() => {
        const content = document.querySelector<HTMLElement>('[role="dialog"]');
        if (!content) return null;
        return {
          duration: getComputedStyle(content).animationDuration,
          running: content.getAnimations().filter((a) => a.playState === 'running').length,
        };
      });
      expect(reduced).not.toBeNull();
      const durationMs = reduced!.duration.endsWith('ms') ? parseFloat(reduced!.duration) : parseFloat(reduced!.duration) * 1000;
      expect(durationMs).toBeLessThanOrEqual(50);
    } finally {
      await deleteUserCompletely(user.userId);
    }
  });

  test('editor dá feedback visual em abas, prévia e autosave no celular', async ({ page }) => {
    const user = await createUserAndSignIn(page);
    const admin = adminClient();
    const content = {
      businessName: 'Ateliê Movimento',
      categoryLabel: 'Beleza',
      description: 'Cuidado de verdade para o seu dia a dia.',
      signature: null,
      textScale: 'amplo',
      logo: null,
      coverPhoto: null,
      coverPhotoFocusX: 50,
      coverPhotoFocusY: 50,
      coverPhotoZoom: 1,
      actionColumns: null,
      actions: [{ type: 'whatsapp', enabled: true, label: 'Falar no WhatsApp', value: '(11) 98765-4321' }],
      catalog: {
        enabled: true,
        title: 'Serviços',
        verb: 'agendar',
        categories: [
          { id: 'cat-1', name: 'Unhas', items: [{ id: 'item-1', name: 'Esmaltação', description: 'Cor lisa e brilho.', priceCents: 5000, photo: null, action: false }] },
          { id: 'cat-2', name: 'Cílios', items: [{ id: 'item-2', name: 'Volume', description: 'Fios leves.', priceCents: 8000, photo: null, action: false }] },
        ],
      },
      hours: 'Seg a sáb · 9h às 19h',
      address: 'Rua das Acácias, 128',
      notes: '',
    };
    try {
      const { data: inserted, error } = await admin
        .from('cards')
        .insert({ user_id: user.userId, segment: 'beauty', family_key: 'editorial', finish_key: 'marfim', content })
        .select('id')
        .single();
      if (error || !inserted) throw error ?? new Error('insert card failed');
      const cardId = inserted.id as string;

      await page.goto(`/cartoes/${cardId}`);
      await expect(page.locator('#editor-panel')).toBeVisible();

      // 1) Troca de aba: conteúdo do painel entra com animação.
      await page.getByRole('tab', { name: 'Catálogo' }).click();
      const panelAnim = await page.locator('#editor-panel .editor-panel-enter').evaluate((el) => getComputedStyle(el).animationName);
      expect(panelAnim).toBe('ui-tab-in');

      // 2) Prévia paginada: próxima página anima na direção correta.
      await page.getByRole('button', { name: 'Próxima página' }).click();
      const preview = page.locator('[data-preview-direction="next"]').first();
      await expect(preview).toBeVisible();
      expect(await preview.evaluate((el) => getComputedStyle(el).animationName)).toBe('ui-preview-next');

      // 3) No celular, o status de salvamento fica visível no cabeçalho e pulsa ao salvar.
      await page.setViewportSize({ width: 390, height: 844 });
      await page.getByRole('tab', { name: 'Identidade' }).click();
      await page.locator('#identity-name').fill('Ateliê Movimento 2');
      await expect
        .poll(
          async () => {
            const { data } = await admin.from('cards').select('content').eq('id', cardId).single();
            return (data?.content as { businessName?: string } | null)?.businessName;
          },
          { timeout: 15000 },
        )
        .toBe('Ateliê Movimento 2');
      const mobileStatus = page.locator('header [data-save-status]');
      await expect(mobileStatus).toBeVisible();
      await expect(mobileStatus).toHaveAttribute('data-save-status', 'saved');
    } finally {
      await deleteUserCompletely(user.userId);
    }
  });

  test('navegação interna mostra progresso de rota e conclui ao chegar', async ({ page }) => {
    const user = await createUserAndSignIn(page);
    try {
      await page.goto('/cartoes');
      await page.evaluate(() => {
        const store = { states: [] as string[] };
        (window as unknown as { __progressStates: string[] }).__progressStates = store.states;
        const record = () => {
          const state = document.querySelector('[data-route-progress]')?.getAttribute('data-state');
          if (state && store.states[store.states.length - 1] !== state) store.states.push(state);
        };
        record();
        new MutationObserver(record).observe(document.documentElement, {
          subtree: true,
          attributes: true,
          attributeFilter: ['data-state'],
        });
      });
      await page.getByRole('link', { name: /Criar (meu primeiro|novo) cartão/ }).first().click();
      await page.waitForURL(/\/cartoes\/novo$/);
      await expect(page.getByRole('heading', { name: /Primeiro, para quem é o seu cartão/ })).toBeVisible();
      const states = await page.evaluate(() => (window as unknown as { __progressStates: string[] }).__progressStates);
      expect(states).toContain('loading');
      expect(states).toContain('done');
    } finally {
      await deleteUserCompletely(user.userId);
    }
  });
});
