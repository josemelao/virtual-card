import { describe, expect, it } from 'vitest';
import { CATALOG_GRID, estimateCatalogItemHeight, planCatalog } from '@/templates/planner';
import { createCategory, createItem } from '@/features/cards/defaults';
import { LIMITS, type Catalog, type CatalogItem, type TextScale } from '@/features/cards/schema';
import type { CatalogVariant } from '@/templates/types';

const LONG_NAME = 'Item de exemplo bem comprido para o catálogo!';
const LONG_DESCRIPTION =
  'Feito com ingredientes selecionados e cuidado em cada detalhe pra você aproveitar o melhor do bairro, com opções pra todos e um atendimento que acolhe. Opção 01';

function longItem(id: string): CatalogItem {
  return createItem({ id, name: LONG_NAME, description: LONG_DESCRIPTION, priceCents: 9_999_999 });
}

function catalogOf(spec: [name: string, count: number][], long = false): Pick<Catalog, 'categories'> {
  return {
    categories: spec.map(([name, count], ci) =>
      createCategory({
        id: `cat-${ci + 1}`,
        name,
        items: Array.from({ length: count }, (_, ii) =>
          long ? longItem(`i-${ci + 1}-${ii + 1}`) : createItem({ id: `i-${ci + 1}-${ii + 1}`, name: `${name} ${ii + 1}` }),
        ),
      }),
    ),
  };
}

function itemIds(pages: ReturnType<typeof planCatalog>['pages']) {
  return pages.flatMap((page) => page.sections.flatMap((section) => section.items.map((item) => item.id)));
}

const VARIANTS: CatalogVariant[] = ['linen', 'cards', 'menu', 'bold'];
const SCALES: TextScale[] = ['amplo', 'maior', 'maximo'];

describe('estimateCatalogItemHeight', () => {
  it('cresce com o tamanho do texto e com o preset, e itens de uma linha não têm sobra gigante', () => {
    const short = createItem({ id: 'short', name: 'X-Burguer', description: 'Pão, blend e queijo.', priceCents: 3290 });
    const long = longItem('long');
    for (const variant of VARIANTS) {
      const shortAmplo = estimateCatalogItemHeight(short, 'amplo', variant);
      const longAmplo = estimateCatalogItemHeight(long, 'amplo', variant);
      const longMaximo = estimateCatalogItemHeight(long, 'maximo', variant);
      expect(longAmplo).toBeGreaterThan(shortAmplo);
      expect(longMaximo).toBeGreaterThan(longAmplo);
      // O cartão acompanha o conteúdo: nome curto + descrição curta ficam bem abaixo da antiga altura fixa (360/430/460).
      expect(shortAmplo).toBeLessThan(200);
      expect(shortAmplo).toBeGreaterThanOrEqual(60);
    }
    // O preset Máximo aumenta a fonte do catálogo (~12%).
    expect(estimateCatalogItemHeight(long, 'maximo', 'linen')).toBeGreaterThanOrEqual(
      estimateCatalogItemHeight(long, 'maior', 'linen'),
    );
    expect(estimateCatalogItemHeight(long, 'maior', 'linen')).toBeGreaterThan(
      estimateCatalogItemHeight(long, 'amplo', 'linen'),
    );
  });

  it('considera foto (mínimo de 160px), preço e variante', () => {
    const bare = createItem({ id: 'bare', name: 'Item', description: '' });
    const withPhoto = createItem({ id: 'photo', name: 'Item', description: '', photo: { path: 'a/b.webp', width: 700, height: 700 } });
    const withPrice = createItem({ id: 'price', name: 'Item', description: '', priceCents: 9_999_999 });
    for (const variant of VARIANTS) {
      expect(estimateCatalogItemHeight(withPhoto, 'amplo', variant)).toBeGreaterThanOrEqual(160);
      expect(estimateCatalogItemHeight(withPrice, 'amplo', variant)).toBeGreaterThan(estimateCatalogItemHeight(bare, 'amplo', variant));
    }
    // cards tem padding horizontal menor (coluna de texto mais estreita) e margem de 10px entre cartões.
    expect(estimateCatalogItemHeight(longItem('l'), 'amplo', 'cards')).toBeGreaterThan(
      estimateCatalogItemHeight(longItem('l'), 'amplo', 'linen'),
    );
  });
});

describe('estimateCatalogItemHeight — texto largo em caixa alta', () => {
  it('não subestima a fronteira de 5→6 linhas em fonte larga (Sora) no preset Máximo', () => {
    const capsName = 'ITEM DE EXEMPLO BEM COMPRIDO PARA O CATÁLOGO!'.slice(0, 48);
    const capsDesc =
      'FEITO COM INGREDIENTES SELECIONADOS E CUIDADO EM CADA DETALHE PRA VOCÊ APROVEITAR O MELHOR DO BAIRRO, COM OPÇÕES PRA TODOS E ATENDIMENTO QUE ACOLHE. '.repeat(2).slice(0, 124);
    const photo = { path: 'caps/photo.webp', width: 700, height: 700 };
    const make = (id: string) => createItem({ id, name: capsName, description: capsDesc, priceCents: 9_999_999, photo });
    const fonts = { headingFont: 'Fraunces', bodyFont: 'Sora' };
    // 4 itens de 6 linhas não cabem numa página só (4 × ~440 + 92 > 1536): o plano precisa quebrar em 2 páginas.
    const plan = planCatalog(
      { categories: [createCategory({ id: 'caps', name: 'CATEGORIA', items: [make('a'), make('b'), make('c'), make('d')] })] },
      'maximo',
      'linen',
      fonts,
    );
    expect(plan.pages.length).toBeGreaterThan(1);
    expect(estimateCatalogItemHeight(make('x'), 'maximo', 'linen', fonts)).toBeGreaterThanOrEqual(385);

    // 160 caracteres em caixa alta com Sora + foto 160px exigem até 10 linhas (o clamp anterior cortava).
    const caps160 = 'FEITO COM INGREDIENTES SELECIONADOS E CUIDADO EM CADA DETALHE PRA VOCÊ APROVEITAR O MELHOR DO BAIRRO, COM OPÇÕES PRA TODOS E ATENDIMENTO QUE ACOLHE. '.repeat(2).slice(0, 160);
    const longCaps = createItem({ id: 'caps160', name: capsName, description: caps160, priceCents: 9_999_999, photo });
    expect(estimateCatalogItemHeight(longCaps, 'maximo', 'linen', fonts)).toBeGreaterThanOrEqual(520);
  });

  it('considera a fonte do acabamento: Bebas Neue é mais estreita que Fraunces/Sora', () => {
    const desc = ('Descrição com ingredientes do hambúrguer e modo de preparo com pontos de carne. '.repeat(2)).slice(0, 100);
    const photo = { path: 'fonts/photo.webp', width: 700, height: 700 };
    const item = createItem({ id: 'font', name: 'Hamburguer artesanal da casa', description: desc, priceCents: 2890, photo });
    const narrow = estimateCatalogItemHeight(item, 'maximo', 'linen', { headingFont: 'Bebas Neue', bodyFont: 'Manrope', verb: 'pedir' });
    const wide = estimateCatalogItemHeight(item, 'maximo', 'linen', { headingFont: 'Fraunces', bodyFont: 'Sora', verb: 'agendar' });
    expect(narrow).toBeLessThan(wide - 20);
  });

  it('texto em caixa alta ocupa mais linhas que o mesmo texto em caixa mista na fonte Sora', () => {
    const mixed = ('Descrição com ingredientes do hambúrguer e modo de preparo com pontos de carne. '.repeat(2)).slice(0, 90);
    const photo = { path: 'caps/photo.webp', width: 700, height: 700 };
    const fonts = { headingFont: 'Fraunces', bodyFont: 'Sora', verb: 'agendar' as const };
    const itemMixed = createItem({ id: 'm', name: 'Hamburguer artesanal', description: mixed, priceCents: 2500, photo });
    const itemCaps = createItem({ id: 'c', name: 'Hamburguer artesanal', description: mixed.toUpperCase(), priceCents: 2500, photo });
    expect(estimateCatalogItemHeight(itemCaps, 'maximo', 'linen', fonts)).toBeGreaterThan(
      estimateCatalogItemHeight(itemMixed, 'maximo', 'linen', fonts),
    );
  });

  it('preço maior ocupa mais largura na coluna lateral e reduz a largura disponível para o texto', () => {
    const desc = ('Descrição com ingredientes do hambúrguer e modo de preparo com pontos de carne. '.repeat(2)).slice(0, 110);
    const photo = { path: 'price/photo.webp', width: 700, height: 700 };
    const fonts = { headingFont: 'Manrope', bodyFont: 'Manrope', verb: 'agendar' as const };
    const cheap = createItem({ id: 'cheap', name: 'X-Burguer', description: desc, priceCents: 2500, photo });
    const expensive = createItem({ id: 'expensive', name: 'X-Burguer', description: desc, priceCents: 9_999_999, photo });
    expect(estimateCatalogItemHeight(expensive, 'maximo', 'linen', fonts)).toBeGreaterThan(
      estimateCatalogItemHeight(cheap, 'maximo', 'linen', fonts),
    );
  });
});

describe('planCatalog', () => {
  it('devolve plano vazio sem itens e ignora categorias vazias', () => {
    const empty = planCatalog({ categories: [] });
    expect(empty.pages).toEqual([]);
    expect(empty.hasIndex).toBe(false);
    expect(empty.coverTargetAnchor).toBeNull();

    const withEmpty = planCatalog({
      categories: [
        createCategory({ id: 'vazia', name: 'Vazia', items: [] }),
        createCategory({ id: 'ok', name: 'OK', items: [createItem({ id: 'a', name: 'A' })] }),
      ],
    });
    expect(withEmpty.pages).toHaveLength(1);
    expect(withEmpty.pages[0].sections.map((s) => s.name)).toEqual(['OK']);
  });

  it('uma categoria com 4 itens cabe em uma página, sem sumário', () => {
    const plan = planCatalog(catalogOf([['Unhas', 4]]));
    expect(plan.pages).toHaveLength(1);
    expect(plan.hasIndex).toBe(false);
    expect(plan.coverTargetAnchor).toBe('catalog-p-1');
    expect(plan.pages[0].anchorId).toBe('catalog-p-1');
    expect(plan.pages[0].sections[0]).toMatchObject({ anchorId: 'cat-cat-1', continuation: false });
    expect(plan.indexEntries).toEqual([{ categoryId: 'cat-1', name: 'Unhas', href: '#cat-cat-1', itemCount: 4 }]);
  });

  it('duas categorias curtas cabem numa página e não geram sumário', () => {
    const plan = planCatalog(catalogOf([['Hambúrgueres', 2], ['Bebidas', 1]]));
    expect(plan.pages).toHaveLength(1);
    expect(plan.pages[0].sections).toHaveLength(2);
    expect(plan.hasIndex).toBe(false);
  });

  it('itens curtos ocupam menos páginas que itens longos na mesma quantidade', () => {
    const spec: [string, number][] = [['Lanches', 10], ['Bebidas', 6]];
    const shortPlan = planCatalog(catalogOf(spec), 'amplo', 'cards');
    const longPlan = planCatalog(catalogOf(spec, true), 'amplo', 'cards');
    expect(shortPlan.pages.length).toBeLessThan(longPlan.pages.length);
    expect(longPlan.pages.length).toBeGreaterThan(1);
    expect(longPlan.hasIndex).toBe(true);
  });

  it('duas categorias longas geram mais de uma página e sumário com âncoras', () => {
    const plan = planCatalog(catalogOf([['Hambúrgueres', 5], ['Pizzas', 5], ['Bebidas', 4]], true));
    expect(plan.pages.length).toBeGreaterThan(1);
    expect(plan.hasIndex).toBe(true);
    expect(plan.coverTargetAnchor).toBe('catalog-index');
    expect(plan.indexEntries.map((entry) => entry.href)).toEqual(['#cat-cat-1', '#cat-cat-2', '#cat-cat-3']);
    const anchors = plan.pages.flatMap((page) => page.sections.map((s) => s.anchorId).filter(Boolean));
    expect(anchors).toEqual(['cat-cat-1', 'cat-cat-2', 'cat-cat-3']);
  });

  it('uma categoria longa quebra em páginas com cabeçalho de continuação', () => {
    const plan = planCatalog(catalogOf([['Serviços', 10]], true));
    expect(plan.pages.length).toBeGreaterThan(1);
    const sections = plan.pages.flatMap((page) => page.sections);
    expect(sections[0]).toMatchObject({ anchorId: 'cat-cat-1', continuation: false });
    expect(sections[0].items.length).toBeGreaterThan(0);
    expect(sections[0].items.length).toBeLessThan(10);
    for (const section of sections.slice(1)) {
      expect(section).toMatchObject({ anchorId: null, continuation: true });
    }
    expect(itemIds(plan.pages)).toHaveLength(10);
    expect(plan.hasIndex).toBe(false);
    expect(plan.coverTargetAnchor).toBe('catalog-p-1');
  });

  it('não deixa cabeçalho de categoria órfão no fim da página', () => {
    const plan = planCatalog(catalogOf([['A', 4], ['B', 2]], true));
    expect(plan.pages).toHaveLength(2);
    expect(plan.pages[0].sections.map((s) => s.name)).toEqual(['A']);
    expect(plan.pages[1].sections[0]).toMatchObject({ name: 'B', continuation: false, anchorId: 'cat-cat-2' });
  });

  it('presets maiores aumentam a altura estimada e reduzem quantos itens cabem por página', () => {
    const spec: [string, number][] = [['Unhas', 20]];
    const amplo = planCatalog(catalogOf(spec, true), 'amplo');
    const maior = planCatalog(catalogOf(spec, true), 'maior');
    const maximo = planCatalog(catalogOf(spec, true), 'maximo');
    const count = (plan: ReturnType<typeof planCatalog>) => plan.pages.reduce((total, page) => total + page.sections.reduce((sum, s) => sum + s.items.length, 0), 0);
    expect(count(amplo)).toBe(20);
    expect(count(maior)).toBe(20);
    expect(count(maximo)).toBe(20);
    expect(maximo.pages.length).toBeGreaterThanOrEqual(maior.pages.length);
    expect(maior.pages.length).toBeGreaterThanOrEqual(amplo.pages.length);
    expect(estimateCatalogItemHeight(longItem('l'), 'maximo', 'linen')).toBeGreaterThan(
      estimateCatalogItemHeight(longItem('l'), 'amplo', 'linen'),
    );
  });

  it('mantém todos os 40 itens em ordem, sem duplicar nem perder nenhum, e respeita o teto de páginas em todos os presets e variantes', () => {
    const spec: [string, number][] = [['A', 8], ['B', 8], ['C', 8], ['D', 8], ['E', 4], ['F', 4]];
    const catalog = catalogOf(spec, true);
    for (const scale of SCALES) {
      for (const variant of VARIANTS) {
        const plan = planCatalog(catalog, scale, variant);
        const ids = itemIds(plan.pages);
        expect(ids).toHaveLength(40);
        expect(new Set(ids).size).toBe(40);
        const expected = catalog.categories.flatMap((c) => c.items.map((i) => i.id));
        expect(ids).toEqual(expected);
        expect(plan.pages.length).toBeLessThanOrEqual(LIMITS.maxPdfPages - 2);
        for (const page of plan.pages) {
          let used = 0;
          for (const section of page.sections) {
            used += section.continuation ? CATALOG_GRID.continuationHeaderHeight : CATALOG_GRID.categoryHeaderHeight;
            for (const item of section.items) used += estimateCatalogItemHeight(item, scale, variant);
          }
          expect(used, `${variant}@${scale} página ${page.index}`).toBeLessThanOrEqual(CATALOG_GRID.contentHeight);
        }
      }
    }
  });
});
