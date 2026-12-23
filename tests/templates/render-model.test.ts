import { describe, expect, it } from 'vitest';
import { LIMITS } from '@/features/cards/schema';
import { buildCardRenderModel, catalogCtaLabel, getMonogram } from '@/templates/render-model';
import { buildSampleRecord, buildStressRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';

describe('getMonogram e rótulos', () => {
  it('usa as iniciais das palavras significativas', () => {
    expect(getMonogram('Studio Íris')).toBe('SI');
    expect(getMonogram('Burger da Praça')).toBe('BP');
    expect(getMonogram('Oficina do Zé')).toBe('OZ');
    expect(getMonogram('Íris')).toBe('IR');
    expect(getMonogram('')).toBe('CB');
  });

  it('gera o rótulo do botão de catálogo', () => {
    expect(catalogCtaLabel('Serviços')).toBe('Ver serviços');
    expect(catalogCtaLabel('Menu')).toBe('Ver menu');
    expect(catalogCtaLabel('  ')).toBe('Ver catálogo');
  });

  it('expõe a frase de assinatura personalizada, nula (padrão) ou vazia (oculta)', () => {
    const record = buildSampleRecord('food', 'apetite', 'brasa');
    const base = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(base.cover.signature).toBeNull();
    expect(base.cover.coverPhotoFocus).toEqual({ x: 50, y: 50, zoom: 1 });
    expect(base.textScale).toBe('amplo');

    record.content.signature = 'Feito no capricho da Vila';
    record.content.coverPhotoFocusX = 22;
    record.content.coverPhotoFocusY = 78;
    record.content.coverPhotoZoom = 1.6;
    record.content.textScale = 'amplo';
    const custom = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(custom.cover.signature).toBe('Feito no capricho da Vila');
    expect(custom.cover.coverPhotoFocus).toEqual({ x: 22, y: 78, zoom: 1.6 });
    expect(custom.textScale).toBe('amplo');

    record.content.signature = '';
    expect(buildCardRenderModel(record, SAMPLE_ASSET_URLS).cover.signature).toBe('');
  });

  it('mantém vários links livres com chaves únicas e leva a preferência de colunas para a capa', () => {
    const record = buildSampleRecord('food', 'apetite', 'brasa');
    record.content.actions = record.content.actions.map((action) =>
      action.type === 'custom' ? { ...action, enabled: true, label: 'Cardápio', value: 'https://exemplo.com/menu' } : action,
    );
    record.content.actions.push({ type: 'custom', id: 'custom-2', enabled: true, label: 'Pix', value: 'https://exemplo.com/pix' });
    record.content.actionColumns = 1;

    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    const customs = model.cover.actions.filter((action) => action.type === 'custom');
    expect(customs.map((action) => [action.key, action.label, action.href])).toEqual([
      ['custom', 'Cardápio', 'https://exemplo.com/menu'],
      ['custom-2', 'Pix', 'https://exemplo.com/pix'],
    ]);
    expect(model.cover.actionColumns).toBe(1);
    expect(new Set(model.cover.actions.map((action) => action.key)).size).toBe(model.cover.actions.length);
  });
});

describe('buildCardRenderModel', () => {
  it('monta capa, sumário e catálogo do exemplo de beleza com links resolvidos', () => {
    const record = buildSampleRecord('beauty', 'editorial', 'marfim');
    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);

    // Altura automática: itens curtos permitem duas categorias na 1ª página do catálogo (antes eram 3 páginas).
    expect(model.totalPages).toBe(4);
    expect(model.pages.map((page) => page.kind)).toEqual(['cover', 'index', 'catalog', 'catalog']);
    expect(model.pages.map((page) => page.pageNumber)).toEqual([1, 2, 3, 4]);
    expect(model.cover.catalogCta).toEqual({ href: '#catalog-index', label: 'Ver serviços' });
    expect(model.cover.coverPhotoSrc).toBe('/samples/beauty-cover.jpg');
    expect(model.cover.actions.map((action) => action.type)).toEqual(['whatsapp', 'instagram', 'location']);
    expect(model.cover.actions[0].href).toBe(
      'https://wa.me/5511987654321?text=' + encodeURIComponent('Olá! Vim pelo cartão digital — Studio Íris. Gostaria de mais informações.'),
    );
    expect(model.cover.actions[2].href).toContain('https://www.google.com/maps/search/?api=1&query=Rua%20das%20Ac%C3%A1cias');

    const index = model.indexPage!;
    expect(index.anchorId).toBe('catalog-index');
    expect(index.entries.map((entry) => entry.href)).toEqual(['#cat-beauty-unhas', '#cat-beauty-cilios', '#cat-beauty-combos']);

    const firstCatalog = model.catalogPages[0];
    const firstCategory = firstCatalog.sections[0];
    expect(firstCategory.anchorId).toBe('cat-beauty-unhas');
    const firstItem = firstCategory.items[0];
    expect(firstItem.name).toBe('Alongamento em gel');
    expect(firstItem.price).toBe('R$ 120,00');
    expect(firstItem.photoSrc).toBe('/samples/beauty-hands.jpg');
    expect(firstItem.orderLabel).toBe('Agendar');
    expect(firstItem.orderHref).toContain('https://wa.me/5511987654321?text=');
    expect(decodeURIComponent(firstItem.orderHref!)).toContain('Gostaria de agendar: Alongamento em gel (R$ 120,00).');

    // Altura automática com métricas reais: a página 1 comporta Unhas, Cílios inteiras e
    // ainda o 1º item de Combos (o 2º continua na página 2, com cabeçalho de continuação).
    expect(firstCatalog.sections.map((section) => section.name)).toEqual(['Unhas', 'Cílios & Sobrancelhas', 'Combos']);
    expect(firstCatalog.sections[1].items).toHaveLength(3);
    expect(firstCatalog.sections[1].anchorId).toBe('cat-beauty-cilios');
    expect(firstCatalog.sections[2]).toMatchObject({ name: 'Combos', continuation: false, anchorId: 'cat-beauty-combos' });
    expect(firstCatalog.sections[2].items).toHaveLength(1);
    const secondCatalog = model.catalogPages[1];
    expect(secondCatalog.sections[0]).toMatchObject({ name: 'Combos', continuation: true, anchorId: null });
    expect(secondCatalog.sections[0].items).toHaveLength(1);
  });

  it('o preset Máximo aumenta a altura estimada dos itens e não gera menos páginas que o Amplo', () => {
    const record = buildStressRecord('beauty', 'editorial', 'marfim');
    const amplo = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    record.content.textScale = 'maximo';
    const maximo = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    // Com altura real e descrições no limite (7 linhas nos dois presets), o total de páginas pode empatar;
    // o que nunca pode é o Máximo ocupar menos páginas que o Amplo.
    expect(maximo.totalPages).toBeGreaterThanOrEqual(amplo.totalPages);
    expect(maximo.totalPages).toBeLessThanOrEqual(LIMITS.maxPdfPages);
    expect(maximo.textScale).toBe('maximo');
    expect(amplo.textScale).toBe('amplo');
  });

  it('no exemplo de alimentação, itens usam o verbo pedir e categoria vira âncora', () => {
    const record = buildSampleRecord('food', 'editorial', 'marfim');
    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(model.cover.catalogCta).toEqual({ href: '#catalog-index', label: 'Ver menu' });
    const first = model.catalogPages[0].sections[0].items[0];
    expect(first.orderLabel).toBe('Pedir');
    expect(decodeURIComponent(first.orderHref!)).toContain('Gostaria de pedir: Clássico da Praça (R$ 28,90).');
  });

  it('sem catálogo, gera só a capa e nenhum CTA de catálogo', () => {
    const record = buildSampleRecord('services', 'editorial', 'marfim');
    record.content.catalog.enabled = false;
    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(model.totalPages).toBe(1);
    expect(model.cover.catalogCta).toBeNull();
    expect(model.indexPage).toBeNull();
    expect(model.catalogPages).toEqual([]);
  });

  it('ignora botão ativo com valor inválido e não gera link de pedido sem WhatsApp válido', () => {
    const record = buildSampleRecord('food', 'editorial', 'marfim');
    record.content.actions = record.content.actions.map((action) =>
      action.type === 'whatsapp' ? { ...action, value: '123' } : action.type === 'instagram' ? { ...action, value: 'inválido com espaço' } : action,
    );
    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(model.cover.actions.map((action) => action.type)).toEqual(['location', 'custom']);
    const allItems = model.catalogPages.flatMap((page) => page.sections.flatMap((section) => section.items));
    expect(allItems.every((item) => item.orderHref === null)).toBe(true);
  });
});
