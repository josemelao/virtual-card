import { describe, expect, it } from 'vitest';
import { buildWebCardModel } from '@/features/web-card/web-model';
import { buildFoodSampleContent, buildSampleRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';

function catalogItems(model: ReturnType<typeof buildWebCardModel>) {
  return model.slides.flatMap((slide) => (slide.kind === 'catalog' ? slide.sections.flatMap((section) => section.items) : []));
}

describe('buildWebCardModel', () => {
  it('monta slides na mesma sequência do PDF: capa, sumário e páginas de catálogo', () => {
    const record = buildSampleRecord('beauty', 'editorial', 'marfim');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);

    expect(model.hasCatalog).toBe(true);
    expect(model.catalogTitle).toBe('Serviços');
    expect(model.slides.map((slide) => slide.kind)).toEqual(['cover', 'index', 'catalog', 'catalog']);
    expect(model.catalogCta).toEqual({ label: 'Ver serviços', targetSlide: 1 });

    expect(model.categories.map((category) => [category.name, category.itemCount, category.slideIndex])).toEqual([
      ['Unhas', 4, 2],
      ['Cílios & Sobrancelhas', 3, 2],
      ['Combos', 2, 2],
    ]);
    expect(model.categories.every((category) => category.anchor.startsWith('wc-cat-'))).toBe(true);
    expect(new Set(model.categories.map((category) => category.anchor)).size).toBe(3);

    const index = model.slides[1];
    expect(index.kind).toBe('index');
    if (index.kind === 'index') {
      expect(index.entries.map((entry) => entry.name)).toEqual(['Unhas', 'Cílios & Sobrancelhas', 'Combos']);
      expect(index.entries.every((entry) => entry.slideIndex === 2)).toBe(true);
      expect(index.entries.map((entry) => entry.itemCount)).toEqual([4, 3, 2]);
    }

    const items = catalogItems(model);
    expect(items).toHaveLength(9);
    const firstItem = items[0];
    expect(firstItem.name).toBe('Alongamento em gel');
    expect(firstItem.price).toBe('R$ 120,00');
    expect(firstItem.photoSrc).toBe('/samples/beauty-hands.jpg');
    expect(firstItem.orderLabel).toBe('Agendar');
    expect(firstItem.orderHref).toContain('https://wa.me/5511987654321?text=');
    expect(decodeURIComponent(firstItem.orderHref!)).toContain('Alongamento em gel (R$ 120,00)');
    expect(items.filter((item) => item.name.startsWith('Combo'))).toHaveLength(2);
    expect(model.cover.actions.map((action) => action.type)).toEqual(['whatsapp', 'instagram', 'location']);
    expect(model.cover.coverPhotoSrc).toBe('/samples/beauty-cover.jpg');
  });

  it('mantém o catálogo de alimentação com 3 categorias e 12 itens e o rótulo do menu', () => {
    const record = buildSampleRecord('food', 'apetite', 'brasa');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.catalogTitle).toBe('Menu');
    expect(model.catalogCta?.label).toBe('Ver menu');
    expect(model.categories.map((category) => category.name)).toEqual(['Hambúrgueres', 'Pizzas', 'Bebidas']);
    expect(model.categories.map((category) => category.itemCount)).toEqual([4, 4, 4]);
    const items = catalogItems(model);
    expect(items).toHaveLength(12);
    expect(items[0].orderLabel).toBe('Pedir');
    expect(decodeURIComponent(items[0].orderHref!)).toContain('Gostaria de pedir: Clássico da Praça (R$ 28,90).');
  });

  it('sem catálogo fica só a capa, sem CTA de catálogo', () => {
    const record = buildSampleRecord('services', 'confianca', 'marinheiro');
    record.content.catalog.enabled = false;
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.hasCatalog).toBe(false);
    expect(model.slides.map((slide) => slide.kind)).toEqual(['cover']);
    expect(model.categories).toEqual([]);
    expect(model.catalogCta).toBeNull();
    expect(model.cover.actions.length).toBeGreaterThan(0);
  });

  it('mantém os itens sem ação como itens sem link de pedido', () => {
    const content = buildFoodSampleContent();
    content.catalog.categories[0].items = content.catalog.categories[0].items.map((item, index) =>
      index === 1 ? { ...item, action: false } : item,
    );
    const record = buildSampleRecord('food', 'urbano', 'mostarda');
    record.content = content;
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    const items = catalogItems(model);
    expect(items[1].name).toBe('Bacon Selvagem');
    expect(items[1].orderHref).toBeNull();
    expect(items[0].orderHref).toBeTruthy();
  });
});
