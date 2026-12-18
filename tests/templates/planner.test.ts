import { describe, expect, it } from 'vitest';
import { CATALOG_GRID, planCatalog } from '@/templates/planner';
import { catalogGridFor } from '@/templates/layout-spec';
import { createCategory, createItem } from '@/features/cards/defaults';
import type { Catalog } from '@/features/cards/schema';

function catalogOf(spec: [name: string, count: number][]): Pick<Catalog, 'categories'> {
  return {
    categories: spec.map(([name, count], ci) =>
      createCategory({
        id: `cat-${ci + 1}`,
        name,
        items: Array.from({ length: count }, (_, ii) => createItem({ id: `i-${ci + 1}-${ii + 1}`, name: `${name} ${ii + 1}` })),
      }),
    ),
  };
}

function itemIds(pages: ReturnType<typeof planCatalog>['pages']) {
  return pages.flatMap((page) => page.sections.flatMap((section) => section.items.map((item) => item.id)));
}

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

  it('duas categorias longas geram mais de uma página e sumário com âncoras', () => {
    const plan = planCatalog(catalogOf([['Hambúrgueres', 5], ['Pizzas', 5], ['Bebidas', 4]]));
    expect(plan.pages.length).toBeGreaterThan(1);
    expect(plan.hasIndex).toBe(true);
    expect(plan.coverTargetAnchor).toBe('catalog-index');
    expect(plan.indexEntries.map((entry) => entry.href)).toEqual(['#cat-cat-1', '#cat-cat-2', '#cat-cat-3']);
    const anchors = plan.pages.flatMap((page) => page.sections.map((s) => s.anchorId).filter(Boolean));
    expect(anchors).toEqual(['cat-cat-1', 'cat-cat-2', 'cat-cat-3']);
  });

  it('uma categoria longa quebra em páginas com cabeçalho de continuação', () => {
    const plan = planCatalog(catalogOf([['Serviços', 10]]));
    expect(plan.pages.length).toBe(3);
    expect(plan.pages[0].sections[0].items).toHaveLength(4);
    expect(plan.pages[1].sections[0]).toMatchObject({ anchorId: null, continuation: true });
    expect(plan.pages[1].sections[0].items).toHaveLength(4);
    expect(plan.pages[2].sections[0]).toMatchObject({ anchorId: null, continuation: true });
    expect(plan.pages[2].sections[0].items).toHaveLength(2);
    expect(plan.hasIndex).toBe(false);
    expect(plan.coverTargetAnchor).toBe('catalog-p-1');
  });

  it('não deixa cabeçalho de categoria órfão no fim da página', () => {
    const plan = planCatalog(catalogOf([['A', 4], ['B', 2]]));
    expect(plan.pages).toHaveLength(2);
    expect(plan.pages[0].sections.map((s) => s.name)).toEqual(['A']);
    expect(plan.pages[1].sections[0]).toMatchObject({ name: 'B', continuation: false, anchorId: 'cat-cat-2' });
  });

  it('presets maiores aumentam a altura do item e reduzem quantos itens cabem por página', () => {
    const amplo = planCatalog(catalogOf([['Unhas', 20]]), 'amplo');
    const maior = planCatalog(catalogOf([['Unhas', 20]]), 'maior');
    const maximo = planCatalog(catalogOf([['Unhas', 20]]), 'maximo');
    const count = (plan: ReturnType<typeof planCatalog>) => plan.pages.reduce((total, page) => total + page.sections.reduce((sum, s) => sum + s.items.length, 0), 0);
    expect(count(amplo)).toBe(20);
    expect(count(maior)).toBe(20);
    expect(count(maximo)).toBe(20);
    expect(maximo.pages.length).toBeGreaterThanOrEqual(maior.pages.length);
    expect(maior.pages.length).toBeGreaterThanOrEqual(amplo.pages.length);
    expect(catalogGridFor('amplo').itemHeight).toBe(CATALOG_GRID.itemHeight);
    expect(catalogGridFor('maximo').itemHeight).toBeGreaterThan(CATALOG_GRID.itemHeight);
  });

  it('mantém todos os 40 itens em ordem, sem duplicar nem perder nenhum, e respeita o teto de páginas em todos os presets', () => {
    const spec: [string, number][] = [['A', 8], ['B', 8], ['C', 8], ['D', 8], ['E', 4], ['F', 4]];
    for (const scale of ['amplo', 'maior', 'maximo'] as const) {
      const grid = catalogGridFor(scale);
      const plan = planCatalog(catalogOf(spec), scale);
      const ids = itemIds(plan.pages);
      expect(ids).toHaveLength(40);
      expect(new Set(ids).size).toBe(40);
      const expected = catalogOf(spec).categories.flatMap((c) => c.items.map((i) => i.id));
      expect(ids).toEqual(expected);
      expect(plan.pages.length).toBeLessThanOrEqual(20 - 2);
      for (const page of plan.pages) {
        let used = 0;
        for (const section of page.sections) {
          used +=
            (section.continuation ? grid.continuationHeaderHeight : grid.categoryHeaderHeight) +
            section.items.length * grid.itemHeight;
        }
        expect(used).toBeLessThanOrEqual(grid.contentHeight);
      }
    }
  });
});
