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
