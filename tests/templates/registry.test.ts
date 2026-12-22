import { describe, expect, it } from 'vitest';
import { CATALOG_FAMILIES, TOTAL_MODELS } from '@/templates/catalog-data';
import { FAMILIES, getFinishDefinition, isValidModel, listGalleryModels, resolveFinishKey, getFamilyOrFallback } from '@/templates/registry';
import { cardContentSchema, LIMITS } from '@/features/cards/schema';
import {
  buildAssinaturaSampleContent,
  buildAtelieSampleContent,
  buildBeautySampleContent,
  buildCafeSampleContent,
  buildCuidadoSampleContent,
  buildEstudioSampleContent,
  buildFoodSampleContent,
  buildFornoSampleContent,
  buildPulsoSampleContent,
  buildRotaMovelSampleContent,
  buildServicesSampleContent,
  buildStressContent,
} from '@/templates/fixtures/sample-cards';

describe('registro de modelos', () => {
  it('tem 18 famílias com 4 acabamentos cada = 72 modelos', () => {
    expect(FAMILIES).toHaveLength(18);
    expect(TOTAL_MODELS).toBe(72);
    for (const family of FAMILIES) {
      expect(family.finishes, family.key).toHaveLength(4);
      expect(new Set(family.finishes.map((finish) => finish.key)).size, family.key).toBe(4);
    }
  });

  it('mantém registry e catálogo puro em sincronia', () => {
    expect(FAMILIES.map(({ key, name, universe }) => ({ key, name, universe }))).toEqual(
      CATALOG_FAMILIES.map(({ key, name, universe }) => ({ key, name, universe })),
    );
    for (const [index, family] of FAMILIES.entries()) {
      expect(family.finishes.map(({ key, name }) => ({ key, name }))).toEqual(CATALOG_FAMILIES[index].finishes);
      for (const finish of family.finishes) {
        expect(finish.swatch, `${family.key}:${finish.key}`).toHaveLength(3);
      }
    }
  });

  it('lista os 72 modelos com sugestões primeiro, sem esconder nenhum', () => {
    const beauty = listGalleryModels('beauty');
    expect(beauty).toHaveLength(72);
    expect(beauty.slice(0, 16).every((model) => model.suggested && model.universe === 'beauty')).toBe(true);
    expect(beauty.slice(16).some((model) => model.suggested)).toBe(false);

    const digital = listGalleryModels('digital');
    expect(digital).toHaveLength(72);
    expect(digital.slice(0, 12).every((model) => model.suggested && model.universe === 'digital')).toBe(true);
    const independent = listGalleryModels('independent');
    expect(independent).toHaveLength(72);
    expect(independent.slice(0, 12).every((model) => model.suggested && model.universe === 'independent')).toBe(true);

    const other = listGalleryModels('other');
    expect(other).toHaveLength(72);
    expect(other.every((model) => !model.suggested)).toBe(true);
    expect(listGalleryModels().map((model) => model.id)).toHaveLength(72);
  });

  it('expõe os tokens completos de cada acabamento e mantém os 18 motivos visuais únicos', () => {
    const decorations = new Set<string>();
    for (const family of FAMILIES) {
      for (const summary of family.finishes) {
        const tokens = getFinishDefinition(family.key, summary.key);
        expect(tokens.key, `${family.key}:${summary.key}`).toBe(summary.key);
        expect(tokens.name).toBe(summary.name);
        expect(tokens.palette.bg).toMatch(/^#[0-9a-f]{6}$/i);
        expect(tokens.palette.accent).toMatch(/^#[0-9a-f]{6}$/i);
        expect(tokens.palette.ink).toMatch(/^#[0-9a-f]{6}$/i);
        expect(tokens.radius).toBeGreaterThan(0);
        expect(tokens.fonts.heading.length).toBeGreaterThan(0);
        expect(tokens.fonts.body.length).toBeGreaterThan(0);
      }
      decorations.add(getFinishDefinition(family.key, family.finishes[0].key).decoration);
    }
    // Cada família tem um motivo visual próprio; as 6 novas acrescentam pulse, collage, crest, garden, stamp e hazard.
    expect(decorations.size).toBe(18);
    // Acabamento desconhecido cai no primeiro da família.
    expect(getFinishDefinition('editorial', 'nao-existe').key).toBe('marfim');
    expect(getFinishDefinition('inexistente', 'x').key).toBe('marfim');
  });

  it('valida família/acabamento e cai no primeiro acabamento quando necessário', () => {
    expect(isValidModel('editorial', 'marfim')).toBe(true);
    expect(isValidModel('editorial', 'inexistente')).toBe(false);
    expect(isValidModel('nao-existe', 'marfim')).toBe(false);
    const family = getFamilyOrFallback('editorial');
    expect(resolveFinishKey(family, 'inexistente')).toBe(family.finishes[0].key);
    expect(getFamilyOrFallback('sumiu').key).toBe('editorial');
  });
});

describe('fixtures de exemplo e estresse', () => {
  const samples = {
    beauty: buildBeautySampleContent(),
    services: buildServicesSampleContent(),
    food: buildFoodSampleContent(),
    cafe: buildCafeSampleContent(),
    forno: buildFornoSampleContent(),
    pulso: buildPulsoSampleContent(),
    estudio: buildEstudioSampleContent(),
    assinatura: buildAssinaturaSampleContent(),
    cuidado: buildCuidadoSampleContent(),
    atelie: buildAtelieSampleContent(),
    rotaMovel: buildRotaMovelSampleContent(),
  };

  it('todos os exemplos passam no esquema e têm WhatsApp válido', () => {
    for (const [name, content] of Object.entries(samples)) {
      const parsed = cardContentSchema.safeParse(content);
      expect(parsed.success, `${name}: ${parsed.success ? '' : parsed.error.issues[0]?.message}`).toBe(true);
      const whatsapp = content.actions.find((action) => action.type === 'whatsapp');
      expect(whatsapp?.value, name).toMatch(/^\(\d{2}\) \d{4,5}-\d{4}$/);
      expect(content.catalog.enabled, name).toBe(true);
    }
  });

  it('o exemplo de estresse respeita os limites do esquema e usa os campos no máximo', () => {
    const content = buildStressContent('beauty');
    const parsed = cardContentSchema.safeParse(content);
    expect(parsed.success, parsed.success ? '' : parsed.error.issues[0]?.message).toBe(true);
    expect(content.businessName).toHaveLength(LIMITS.businessName);
    expect(content.categoryLabel).toHaveLength(LIMITS.categoryLabel);
    expect(content.description).toHaveLength(LIMITS.description);
    expect(content.signature).toHaveLength(LIMITS.signature);
    expect(content.hours).toHaveLength(LIMITS.textLine);
    expect(content.address).toHaveLength(LIMITS.address);
    expect(content.notes).toHaveLength(LIMITS.notes);
    const enabled = content.actions.filter((action) => action.enabled);
    expect(enabled).toHaveLength(LIMITS.maxActions);
    expect(enabled.every((action) => action.label.length === LIMITS.actionLabel)).toBe(true);
    expect(content.catalog.title).toHaveLength(LIMITS.catalogTitle);
    expect(content.catalog.categories).toHaveLength(LIMITS.maxCategories);
    expect(content.catalog.categories.every((category) => category.name.length === LIMITS.categoryName)).toBe(true);
    const items = content.catalog.categories.flatMap((category) => category.items);
    expect(items).toHaveLength(LIMITS.maxItems);
    expect(items.every((item) => item.name.length === LIMITS.itemName)).toBe(true);
    expect(items.every((item) => item.description.length === LIMITS.itemDescription)).toBe(true);
    expect(items.every((item) => item.priceCents === LIMITS.maxPriceCents && item.photo !== null)).toBe(true);
  });
});
