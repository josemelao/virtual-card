import { describe, expect, it } from 'vitest';
import { buildWebCardModel } from '@/features/web-card/web-model';
import { buildFoodSampleContent, buildSampleRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';

describe('buildWebCardModel', () => {
  it('reúne as categorias de beleza numa seção por categoria, juntando as que o PDF dividiu em páginas', () => {
    const record = buildSampleRecord('beauty', 'editorial', 'marfim');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);

    expect(model.hasCatalog).toBe(true);
    expect(model.catalogTitle).toBe('Serviços');
    expect(model.catalogCta).toEqual({ href: '#catalogo', label: 'Ver serviços' });
    expect(model.categories.map((category) => category.name)).toEqual(['Unhas', 'Cílios & Sobrancelhas', 'Combos']);
    expect(model.categories.map((category) => category.items.length)).toEqual([4, 3, 2]);
    expect(model.categories.every((category) => category.anchor.startsWith('wc-cat-'))).toBe(true);
    expect(new Set(model.categories.map((category) => category.anchor)).size).toBe(3);

    const firstItem = model.categories[0].items[0];
    expect(firstItem.name).toBe('Alongamento em gel');
    expect(firstItem.price).toBe('R$ 120,00');
    expect(firstItem.photoSrc).toBe('/samples/beauty-hands.jpg');
    expect(firstItem.orderLabel).toBe('Agendar');
    expect(firstItem.orderHref).toContain('https://wa.me/5511987654321?text=');
    expect(decodeURIComponent(firstItem.orderHref!)).toContain('Alongamento em gel (R$ 120,00)');

    // A última categoria ("Combos") tinha continuação em outra página no PDF; na web os 2 itens ficam juntos.
    expect(model.categories[2].items.map((item) => item.name)).toEqual(['Combo mãos + pés', 'Combo noiva']);
    expect(model.cover.actions.map((action) => action.type)).toEqual(['whatsapp', 'instagram', 'location']);
    expect(model.cover.coverPhotoSrc).toBe('/samples/beauty-cover.jpg');
  });

  it('mantém o catálogo de alimentação com 3 categorias e 12 itens e o rótulo do menu', () => {
    const record = buildSampleRecord('food', 'apetite', 'brasa');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.catalogTitle).toBe('Menu');
    expect(model.catalogCta?.label).toBe('Ver menu');
    expect(model.categories.map((category) => category.name)).toEqual(['Hambúrgueres', 'Pizzas', 'Bebidas']);
    expect(model.categories.map((category) => category.items.length)).toEqual([4, 4, 4]);
    expect(model.categories.flatMap((category) => category.items)).toHaveLength(12);
    expect(model.categories[0].items[0].orderLabel).toBe('Pedir');
    expect(decodeURIComponent(model.categories[0].items[0].orderHref!)).toContain('Gostaria de pedir: Clássico da Praça (R$ 28,90).');
  });

  it('sem catálogo não cria seção nem CTA de catálogo', () => {
    const record = buildSampleRecord('services', 'confianca', 'marinheiro');
    record.content.catalog.enabled = false;
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.hasCatalog).toBe(false);
    expect(model.categories).toEqual([]);
    expect(model.catalogCta).toBeNull();
    expect(model.cover.actions.length).toBeGreaterThan(0);
  });

  it('mantém os itens sem ação como itens sem link de pedido', () => {
    const content = buildFoodSampleContent();
    content.catalog.categories[0].items = content.catalog.categories[0].items.map((item, index) => (index === 1 ? { ...item, action: false } : item));
    const record = buildSampleRecord('food', 'urbano', 'mostarda');
    record.content = content;
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    const item = model.categories[0].items[1];
    expect(item.name).toBe('Bacon Selvagem');
    expect(item.orderHref).toBeNull();
    expect(model.categories[0].items[0].orderHref).toBeTruthy();
  });
});
