import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuthShell } from '@/components/auth/auth-shell';
import { brand } from '@/config/brand';
import { FAMILY_COUNT, FINISHES_PER_FAMILY, MODEL_COUNT } from '@/config/site';
import { CATALOG_FAMILIES, TOTAL_MODELS } from '@/templates/catalog-data';

describe('conteúdo do site derivado do catálogo', () => {
  it('mantém contadores em sincronia com o catálogo puro', () => {
    expect(MODEL_COUNT).toBe(TOTAL_MODELS);
    expect(FAMILY_COUNT).toBe(CATALOG_FAMILIES.length);
    expect(FINISHES_PER_FAMILY).toBe(4);
  });

  it('AuthShell usa o e-mail de suporte centralizado da marca', () => {
    const html = renderToStaticMarkup(
      <AuthShell>
        <div>conteúdo</div>
      </AuthShell>,
    );
    expect(html).toContain(brand.supportEmail);
    expect(html).toContain(`${MODEL_COUNT} modelos`);
  });
});
