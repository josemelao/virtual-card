import { describe, expect, it } from 'vitest';
import { buildWebCardModel } from '@/features/web-card/web-model';
import {
  buildFoodSampleContent,
  buildSampleRecord,
  buildStressRecord,
  SAMPLE_ASSET_URLS,
} from '@/templates/fixtures/sample-cards';

function catalogItems(model: ReturnType<typeof buildWebCardModel>) {
  return model.slides.flatMap((slide) => (slide.kind === 'catalog' ? slide.sections.flatMap((section) => section.items) : []));
}

describe('buildWebCardModel', () => {
  it('monta slides próprios da web: capa, sumário e uma página por categoria', () => {
    const record = buildSampleRecord('beauty', 'editorial', 'marfim');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);

    expect(model.hasCatalog).toBe(true);
    expect(model.catalogTitle).toBe('Serviços');
    expect(model.slides.map((slide) => slide.kind)).toEqual(['cover', 'index', 'catalog', 'catalog', 'catalog']);
    expect(model.catalogCta).toEqual({ label: 'Ver serviços', targetSlide: 1 });

    expect(model.categories.map((category) => [category.name, category.itemCount, category.slideIndex])).toEqual([
      ['Unhas', 4, 2],
      ['Cílios & Sobrancelhas', 3, 3],
      ['Combos', 2, 4],
    ]);
    expect(model.categories.every((category) => category.anchor.startsWith('wc-cat-'))).toBe(true);
    expect(new Set(model.categories.map((category) => category.anchor)).size).toBe(3);

    const index = model.slides[1];
    expect(index.kind).toBe('index');
    if (index.kind === 'index') {
      expect(index.entries.map((entry) => entry.name)).toEqual(['Unhas', 'Cílios & Sobrancelhas', 'Combos']);
      expect(index.entries.map((entry) => entry.slideIndex)).toEqual([2, 3, 4]);
      expect(index.entries.map((entry) => entry.itemCount)).toEqual([4, 3, 2]);
    }

    const catalogSlides = model.slides.slice(2);
    expect(catalogSlides.every((slide) => slide.kind === 'catalog' && slide.sections.length === 1 && !slide.sections[0].continuation)).toBe(true);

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
    expect(model.categories.map((category) => category.slideIndex)).toEqual([2, 3, 4]);
    const items = catalogItems(model);
    expect(items).toHaveLength(12);
    expect(items[0].orderLabel).toBe('Pedir');
    expect(decodeURIComponent(items[0].orderHref!)).toContain('Gostaria de pedir: Clássico da Praça (R$ 28,90).');
  });

  it('com uma única categoria não cria sumário e o CTA abre direto a página da categoria', () => {
    const record = buildSampleRecord('beauty', 'editorial', 'marfim');
    record.content.catalog.categories = record.content.catalog.categories.slice(0, 1);
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.slides.map((slide) => slide.kind)).toEqual(['cover', 'catalog']);
    expect(model.catalogCta).toEqual({ label: 'Ver serviços', targetSlide: 1 });
    expect(model.categories.map((category) => category.slideIndex)).toEqual([1]);
    expect(model.slides[1].kind === 'catalog' && model.slides[1].sections[0].items).toHaveLength(4);
  });

  it('desacopla a paginação do PDF: 6 categorias e 40 itens viram 8 slides, sem continuações', () => {
    const record = buildStressRecord('beauty', 'editorial', 'marfim');
    const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);
    expect(model.slides.map((slide) => slide.kind)).toEqual(['cover', 'index', 'catalog', 'catalog', 'catalog', 'catalog', 'catalog', 'catalog']);
    expect(model.categories.map((category) => category.itemCount)).toEqual([7, 7, 7, 7, 6, 6]);
    expect(model.categories.map((category) => category.slideIndex)).toEqual([2, 3, 4, 5, 6, 7]);
    for (const slide of model.slides) {
      if (slide.kind !== 'catalog') continue;
      expect(slide.sections).toHaveLength(1);
      expect(slide.sections[0].continuation).toBe(false);
    }
    const items = catalogItems(model);
    expect(items).toHaveLength(40);
    expect(items.every((item) => item.name.length <= 48 && (item.description?.length ?? 0) <= 160)).toBe(true);
    const index = model.slides[1];
    if (index.kind === 'index') {
      expect(index.entries.map((entry) => entry.slideIndex)).toEqual([2, 3, 4, 5, 6, 7]);
    }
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
