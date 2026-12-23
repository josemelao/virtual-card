import { describe, expect, it } from 'vitest';
import { buildSampleRecord, buildStressRecord } from '@/templates/fixtures/sample-cards';
import { getFinishDefinition } from '@/templates/registry';
import { estimateCatalogItemHeight, planCatalog } from '@/templates/planner';

function setup(family: string, finish: string, universe: 'beauty' | 'food' | 'services', kind: 'sample' | 'stress') {
  const record = kind === 'stress' ? buildStressRecord(universe, family, finish) : buildSampleRecord(universe, family, finish);
  const tokens = getFinishDefinition(family, finish);
  const catalog = record.content.catalog;
  const context = {
    headingFont: tokens.fonts.heading,
    headingWeight: tokens.headingWeight,
    bodyFont: tokens.fonts.body,
    bodyWeight: tokens.bodyWeight,
    verb: catalog.verb,
  };
  return { record, tokens, catalog, context };
}

/**
 * Alturas reais medidas no navegador (layout 1080x1920, fontes reais) para os
 * itens de referência; o estimador precisa ficar entre a altura real e +8px.
 */
describe('estimativa do catálogo com métricas reais das fontes', () => {
  it('prevê a altura dos itens dentro de +0..+8px do valor real (sem vão nem estouro)', () => {
    const editorial = setup('editorial', 'marfim', 'beauty', 'sample');
    const editorialItems = editorial.catalog.categories.flatMap((c) => c.items);
    const manutencao = editorialItems.find((item) => item.name === 'Manutenção de alongamento')!;
    const blindagem = editorialItems.find((item) => item.name === 'Blindagem das unhas')!;
    // Reais: 119px (1 linha de descrição) e 180px (com foto).
    expect(estimateCatalogItemHeight(manutencao, 'amplo', editorial.tokens.catalogVariant, editorial.context)).toBeGreaterThanOrEqual(119);
    expect(estimateCatalogItemHeight(manutencao, 'amplo', editorial.tokens.catalogVariant, editorial.context)).toBeLessThanOrEqual(127);
    expect(estimateCatalogItemHeight(blindagem, 'amplo', editorial.tokens.catalogVariant, editorial.context)).toBeGreaterThanOrEqual(180);
    expect(estimateCatalogItemHeight(blindagem, 'amplo', editorial.tokens.catalogVariant, editorial.context)).toBeLessThanOrEqual(188);

    const apetite = setup('apetite', 'brasa', 'food', 'sample');
    const bacon = apetite.catalog.categories.flatMap((c) => c.items).find((item) => item.name === 'Bacon Selvagem')!;
    // Real: 146px + 10px de margem = 156px consumidos.
    const baconEstimate = estimateCatalogItemHeight(bacon, 'amplo', apetite.tokens.catalogVariant, apetite.context);
    expect(baconEstimate).toBeGreaterThanOrEqual(156);
    expect(baconEstimate).toBeLessThanOrEqual(164);

    const apetiteStress = setup('apetite', 'brasa', 'food', 'stress');
    const apetiteStressItem = apetiteStress.catalog.categories[0].items[0];
    // Real: 349px + 10px de margem = 359px consumidos; 4 itens cabem por página.
    const stressEstimate = estimateCatalogItemHeight(apetiteStressItem, 'amplo', apetiteStress.tokens.catalogVariant, apetiteStress.context);
    expect(stressEstimate).toBeGreaterThanOrEqual(359);
    expect(stressEstimate).toBeLessThanOrEqual(366);
    const plan = planCatalog(apetiteStress.catalog, 'amplo', apetiteStress.tokens.catalogVariant, apetiteStress.context);
    const page1Used = 92 + 4 * stressEstimate;
    expect(page1Used).toBeLessThanOrEqual(1536);
    expect(plan.pages[0].sections[0].items.length).toBeGreaterThanOrEqual(3);

    const confiancaStress = setup('confianca', 'ardosia', 'services', 'stress');
    // Real: 389px (sem margem); 4 itens com continuação cabem (56 + 4*389 = 1612 > 1536 → 3 por página).
    const confiancaEstimate = estimateCatalogItemHeight(
      confiancaStress.catalog.categories[0].items[0],
      'amplo',
      confiancaStress.tokens.catalogVariant,
      confiancaStress.context,
    );
    expect(confiancaEstimate).toBeGreaterThanOrEqual(389);
    expect(confiancaEstimate).toBeLessThanOrEqual(398);

    const editorialMax = setup('editorial', 'marfim', 'beauty', 'stress');
    const editorialMaxEstimate = estimateCatalogItemHeight(
      editorialMax.catalog.categories[0].items[0],
      'maximo',
      editorialMax.tokens.catalogVariant,
      editorialMax.context,
    );
    // Real: 479px; 3 itens + cabeçalho (92px) cabem em 1536px (92 + 3*479 = 1529).
    expect(editorialMaxEstimate).toBeGreaterThanOrEqual(479);
    expect(editorialMaxEstimate).toBeLessThanOrEqual(486);
    expect(92 + 3 * editorialMaxEstimate).toBeLessThanOrEqual(1536);
  });

  it('aproveita o espaço real da página em vez de quebrar item que ainda cabe', () => {
    // Editorial: 4+3+2 itens. O 1º item de "Combos" cabe no fim da página 1 (antes ia para a página 2).
    const editorial = setup('editorial', 'marfim', 'beauty', 'sample');
    const editorialPlan = planCatalog(editorial.catalog, 'amplo', editorial.tokens.catalogVariant, editorial.context);
    expect(editorialPlan.pages).toHaveLength(2);
    expect(editorialPlan.pages[0].sections.map((s) => s.items.length)).toEqual([4, 3, 1]);
    expect(editorialPlan.pages[1].sections[0]).toMatchObject({ name: 'Combos', continuation: true });
    expect(editorialPlan.pages[1].sections[0].items).toHaveLength(1);

    // Apetite: 4+4+4 itens cabem em 2 páginas (4+4 / 4), sem quebrar "Pizzas" no meio.
    const apetite = setup('apetite', 'brasa', 'food', 'sample');
    const apetitePlan = planCatalog(apetite.catalog, 'amplo', apetite.tokens.catalogVariant, apetite.context);
    expect(apetitePlan.pages).toHaveLength(2);
    expect(apetitePlan.pages[0].sections.map((s) => s.items.length)).toEqual([4, 4]);
    expect(apetitePlan.pages[1].sections.map((s) => s.items.length)).toEqual([4]);
  });
});
