import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AccountSkeleton, DashboardSkeleton, EditorSkeleton, WizardSkeleton } from '@/components/app/skeletons';

describe('skeletons de carregamento', () => {
  it('expõem role=status, aria-label e blocos com shimmer', () => {
    for (const [name, Component] of Object.entries({ DashboardSkeleton, EditorSkeleton, WizardSkeleton, AccountSkeleton })) {
      const html = renderToStaticMarkup(<Component />);
      expect(html, name).toContain('role="status"');
      expect(html, name).toContain('aria-label="Carregando..."');
      expect(html, name).toContain('skeleton');
    }
  });
});
