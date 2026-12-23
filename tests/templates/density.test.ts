import { describe, expect, it } from 'vitest';
import { computeCoverDensity, densityTextScale } from '@/templates/cover-density';
import {
  buildBeautySampleContent,
  buildCapsRecord,
  buildMinimalRecord,
  buildShortRecord,
  buildStressRecord,
  SAMPLE_ASSET_URLS,
} from '@/templates/fixtures/sample-cards';
import { buildCardRenderModel } from '@/templates/render-model';

describe('densidade automática das capas (3 níveis)', () => {
  it('classifica conteúdo normal, curto e máximo como esperado', () => {
    const normal = buildCardRenderModel(
      { id: 'n', userId: 'u', segment: 'beauty', familyKey: 'editorial', finishKey: 'marfim', content: buildBeautySampleContent(), createdAt: '', updatedAt: '' },
      SAMPLE_ASSET_URLS,
    );
    expect(normal.cover.density).toBe('normal');
    expect(normal.cover.densityTextScale).toBe(1);

    const shortRecord = buildShortRecord('food', 'apetite', 'brasa');
    shortRecord.content.textScale = 'maximo';
    const short = buildCardRenderModel(shortRecord, SAMPLE_ASSET_URLS);
    expect(short.cover.density).toBe('compact');
    expect(short.cover.densityTextScale).toBe(1.188);

    const stressRecord = buildStressRecord('beauty', 'editorial', 'marfim');
    stressRecord.content.textScale = 'maximo';
    const stress = buildCardRenderModel(stressRecord, SAMPLE_ASSET_URLS);
    expect(stress.cover.density).toBe('packed');
    expect(stress.cover.densityTextScale).toBe(1.125);

    const minimalRecord = buildMinimalRecord('beauty', 'editorial', 'marfim');
    minimalRecord.content.textScale = 'maximo';
    const minimal = buildCardRenderModel(minimalRecord, SAMPLE_ASSET_URLS);
    expect(minimal.cover.density).toBe('normal');
    expect(minimal.cover.densityTextScale).toBe(1.25);

    const caps = buildCardRenderModel(buildCapsRecord('beauty', 'editorial', 'oliva'), SAMPLE_ASSET_URLS);
    expect(caps.cover.density).toBe('normal');
  });

  it('nunca reduz a tipografia abaixo do padrão Amplo (1×)', () => {
    expect(densityTextScale('packed', 'amplo')).toBe(1);
    expect(densityTextScale('packed', 'maior')).toBeGreaterThanOrEqual(1);
    expect(densityTextScale('packed', 'maior')).toBeLessThan(1.12);
    expect(densityTextScale('packed', 'maximo')).toBe(1.125);
    expect(densityTextScale('compact', 'maximo')).toBe(1.188);
    expect(densityTextScale('normal', 'maximo')).toBe(1.25);
  });

  it('considera o pior caso real (texto largo, 5 botões + catálogo, informações longas)', () => {
    const density = computeCoverDensity({
      businessName: 'Designer & Desenvolvimento Web Ltda ME',
      categoryLabel: 'Design de sites profissionais',
      description: 'Design de sites, criação de marcas, publicações de instagram, Design sites, criação de marcas, publicações de instagram!',
      hours: 'De segunda a sábado das 9h às 20h, domingos com agendamento e feriados especiais',
      address: 'Avenida das Palmeiras, 12345, Sala 12B, Bloco B2, Centro, Cidade Exemplo, CEP 00000-000',
      notes: 'Pix, débito e crédito em 6x, estacionamento na porta, entrega no bairro e agendamento pelo WhatsApp.',
      actionCount: 5,
      hasCatalogCta: true,
      textScale: 'maximo',
    });
    expect(density).toBe('packed');
  });
});
