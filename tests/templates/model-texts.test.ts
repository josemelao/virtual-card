import { describe, expect, it } from 'vitest';
import { cardContentSchema } from '@/features/cards/schema';
import { parseStoredContent } from '@/features/cards/normalize';
import { buildSampleRecord, SAMPLE_ASSET_URLS, buildStressRecord } from '@/templates/fixtures/sample-cards';
import { resolveModelTexts } from '@/templates/model-texts';
import { buildCardRenderModel } from '@/templates/render-model';
import { defaultSignatureFor } from '@/templates/signatures';

const emptyTexts = { badge: null, kicker: null, tag: null, credential: null, highlight: null };

describe('modelTexts — tri-state e resolução por família', () => {
  it('aplica o padrão da família quando o campo é null e oculta quando é vazio', () => {
    expect(resolveModelTexts('pulso', emptyTexts)).toEqual({
      ...emptyTexts,
      badge: 'Disponível para projetos',
    });
    expect(resolveModelTexts('estudio', emptyTexts)).toMatchObject({ kicker: 'Portfólio', tag: 'Direção de arte' });
    expect(resolveModelTexts('cuidado', emptyTexts)).toMatchObject({ badge: 'Agendamento online', credential: null, tag: null });
    expect(resolveModelTexts('pulso', { ...emptyTexts, badge: '' }).badge).toBeNull();
    expect(resolveModelTexts('pulso', { ...emptyTexts, badge: 'Aberto a freelas' }).badge).toBe('Aberto a freelas');
    expect(resolveModelTexts('cuidado', { ...emptyTexts, credential: 'CRP 00/00000' }).credential).toBe('CRP 00/00000');
    expect(resolveModelTexts('rota-movel', emptyTexts).badge).toBe('Atende em domicílio');
    expect(defaultSignatureFor('atelie')).toBe('com tempo e afeto');
  });

  it('não afeta as 12 famílias atuais', () => {
    for (const family of ['editorial', 'noir', 'confiabilidade', 'apetite', 'cafe', 'forno', 'rota']) {
      expect(resolveModelTexts(family, { ...emptyTexts, badge: 'x' })).toEqual(emptyTexts);
    }
  });

  it('schema antigo sem modelTexts recebe defaults e normalize preserva o restante', () => {
    const parsed = cardContentSchema.parse({
      businessName: 'Studio',
      categoryLabel: '',
      description: '',
      signature: null,
      textScale: 'amplo',
      logo: null,
      coverPhoto: null,
      coverPhotoFocusX: 50,
      coverPhotoFocusY: 50,
      coverPhotoZoom: 1,
      actionColumns: null,
      actions: [],
      catalog: { enabled: false, title: 'Serviços', verb: 'agendar', categories: [] },
      hours: '',
      address: '',
      notes: '',
    });
    expect(parsed.modelTexts).toEqual(emptyTexts);

    const legacy = parseStoredContent('digital', { businessName: 'Lia', modelTexts: { badge: 'Aberto', kicker: 42 } });
    expect(legacy.businessName).toBe('Lia');
    expect(legacy.modelTexts.badge).toBe('Aberto');
    expect(legacy.modelTexts.kicker).toBeNull();
  });

  it('expõe modelTexts resolvidos no CoverModel e o web-model herda', () => {
    const record = buildSampleRecord('digital', 'pulso', 'neon');
    const base = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(base.cover.modelTexts.badge).toBe('Disponível para projetos');
    expect(base.cover.modelTexts.highlight).toBeNull();

    record.content.modelTexts = { ...record.content.modelTexts, badge: 'Aberto a projetos', highlight: '@lia.design' };
    const custom = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    expect(custom.cover.modelTexts.badge).toBe('Aberto a projetos');
    expect(custom.cover.modelTexts.highlight).toBe('@lia.design');

    record.content.modelTexts = { ...record.content.modelTexts, badge: '' };
    expect(buildCardRenderModel(record, SAMPLE_ASSET_URLS).cover.modelTexts.badge).toBeNull();
  });

  it('novos segmentos são aceitos no schema', () => {
    const stress = buildStressRecord('digital', 'pulso', 'neon');
    expect(cardContentSchema.safeParse(stress.content).success).toBe(true);
  });
});
