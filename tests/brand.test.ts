import { describe, expect, it } from 'vitest';
import { brand, getSiteUrl } from '@/config/brand';

describe('brand', () => {
  it('expõe o nome provisório e o e-mail de contato', () => {
    expect(brand.name).toBe('Cartão do Bairro');
    expect(brand.supportEmail).toContain('@');
    expect(brand.provisional).toBe(true);
  });

  it('remove barra final da URL do site', () => {
    const previous = process.env.NEXT_PUBLIC_SITE_URL;
    process.env.NEXT_PUBLIC_SITE_URL = 'https://exemplo.com/';
    expect(getSiteUrl()).toBe('https://exemplo.com');
    if (previous === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previous;
  });
});
