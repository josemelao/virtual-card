import { describe, expect, it } from 'vitest';
import { buildBeautySampleContent } from '@/templates/fixtures/sample-cards';
import { parseStoredContent } from '@/features/cards/normalize';
import { ACTION_TYPES } from '@/features/cards/schema';

describe('parseStoredContent', () => {
  it('preserva um conteúdo válido salvo no banco', () => {
    const content = buildBeautySampleContent();
    const parsed = parseStoredContent('beauty', JSON.parse(JSON.stringify(content)));
    expect(parsed).toEqual(content);
  });

  it('devolve conteúdo vazio do ramo quando o JSON é inválido', () => {
    for (const raw of [null, 'texto', 42, [], { actions: 'x', catalog: 'y' }]) {
      const parsed = parseStoredContent('food', raw);
      expect(parsed.businessName).toBe('');
      expect(parsed.catalog.title).toBe('Menu');
      expect(parsed.actions).toHaveLength(ACTION_TYPES.length);
    }
  });

  it('completa botões ausentes e ignora tipos desconhecidos', () => {
    const parsed = parseStoredContent('services', {
      businessName: 'Oficina X',
      actions: [
        { type: 'whatsapp', enabled: true, label: 'Falar', value: '(11) 91234-5678' },
        { type: 'inexistente', enabled: true, label: '', value: '' },
      ],
    });
    expect(parsed.businessName).toBe('Oficina X');
    expect(parsed.actions.map((action) => action.type)).toEqual([...ACTION_TYPES]);
    expect(parsed.actions.find((action) => action.type === 'whatsapp')?.enabled).toBe(true);
    expect(parsed.actions.find((action) => action.type === 'instagram')?.enabled).toBe(false);
  });

  it('migra presets antigos de texto para Amplo e preserva Maior/Máximo', () => {
    for (const legacy of ['compacto', 'padrao', 'amplo', undefined, 'desconhecido']) {
      const parsed = parseStoredContent('beauty', { businessName: 'Studio', textScale: legacy });
      expect(parsed.textScale).toBe('amplo');
    }
    expect(parseStoredContent('beauty', { businessName: 'Studio', textScale: 'maior' }).textScale).toBe('maior');
    expect(parseStoredContent('beauty', { businessName: 'Studio', textScale: 'maximo' }).textScale).toBe('maximo');
  });

  it('descarta conteúdo que viola limites graves e devolve o padrão do ramo', () => {
    const tooManyActions = Array.from({ length: 7 }, (_, index) => ({
      type: ACTION_TYPES[index],
      enabled: true,
      label: 'Botão',
      value: '(11) 91234-5678',
    }));
    const parsed = parseStoredContent('beauty', { businessName: 'X', actions: tooManyActions });
    expect(parsed.businessName).toBe('');
    expect(parsed.actions.filter((action) => action.enabled)).toHaveLength(1);
  });
});
