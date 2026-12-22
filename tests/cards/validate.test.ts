import { describe, expect, it } from 'vitest';
import { createCategory, createEmptyContent, createItem } from '@/features/cards/defaults';
import { validateForExport } from '@/features/cards/validate';
import { cardContentSchema, LIMITS, SEGMENTS } from '@/features/cards/schema';

function validContent() {
  const content = createEmptyContent('beauty');
  content.businessName = 'Studio Íris';
  content.actions = content.actions.map((action) => ({
    ...action,
    enabled: action.type === 'whatsapp' || action.type === 'location',
    value: action.type === 'whatsapp' ? '(11) 91234-5678' : action.value,
  }));
  content.address = 'Rua das Flores, 123';
  content.catalog.enabled = true;
  const category = createCategory({ name: 'Unhas', items: [createItem({ name: 'Alongamento em gel', priceCents: 12000 })] });
  content.catalog.categories = [category];
  return content;
}

function wrap(content: ReturnType<typeof createEmptyContent>) {
  return {
    id: 'card-1',
    userId: 'user-1',
    segment: content === undefined ? ('beauty' as const) : ('beauty' as const),
    familyKey: 'editorial',
    finishKey: 'marfim',
    content,
    createdAt: '',
    updatedAt: '',
  };
}

describe('validateForExport', () => {
  it('aceita um cartão completo', () => {
    expect(validateForExport(wrap(validContent()))).toEqual([]);
  });

  it('exige nome do negócio', () => {
    const content = validContent();
    content.businessName = ' ';
    const issues = validateForExport(wrap(content));
    expect(issues).toEqual([expect.objectContaining({ path: 'businessName', section: 'identity' })]);
  });

  it('valida cada botão ativo e ignora os desativados', () => {
    const content = validContent();
    content.actions = content.actions.map((action) =>
      action.type === 'instagram' ? { ...action, enabled: true, value: '' } : action,
    );
    const issues = validateForExport(wrap(content));
    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ path: 'actions.instagram.value', section: 'actions' });
  });

  it('exige rótulo em botão ativo', () => {
    const content = validContent();
    content.actions = content.actions.map((action) => (action.type === 'whatsapp' ? { ...action, label: '' } : action));
    const issues = validateForExport(wrap(content));
    expect(issues[0]).toMatchObject({ path: 'actions.whatsapp.label', section: 'actions' });
  });

  it('exige endereço quando o botão de localização está ativo', () => {
    const content = validContent();
    content.address = '';
    content.actions = content.actions.map((action) => (action.type === 'location' ? { ...action, enabled: true } : action));
    const issues = validateForExport(wrap(content));
    expect(issues).toEqual([expect.objectContaining({ path: 'address', section: 'info' })]);
  });

  it('exige WhatsApp válido para itens com ação de pedido', () => {
    const content = validContent();
    content.actions = content.actions.map((action) => (action.type === 'whatsapp' ? { ...action, value: '123' } : action));
    const issues = validateForExport(wrap(content));
    expect(issues).toEqual([expect.objectContaining({ path: 'actions.whatsapp.value', section: 'actions' })]);
  });

  it('recusa catálogo ativo sem itens e categoria sem nome', () => {
    const content = validContent();
    content.catalog.categories = [createCategory({ name: '', items: [] })];
    const issues = validateForExport(wrap(content));
    expect(issues.map((issue) => issue.path)).toEqual(
      expect.arrayContaining(['catalog.categories', `catalog.categories.${content.catalog.categories[0].id}.name`]),
    );
  });

  it('recusa item sem nome', () => {
    const content = validContent();
    content.catalog.categories[0].items[0].name = '  ';
    const issues = validateForExport(wrap(content));
    expect(issues).toEqual([
      expect.objectContaining({
        path: `catalog.categories.${content.catalog.categories[0].id}.items.${content.catalog.categories[0].items[0].id}.name`,
        section: 'catalog',
      }),
    ]);
  });

  it('exige algo clicável no cartão', () => {
    const content = validContent();
    content.catalog.enabled = false;
    content.actions = content.actions.map((action) => ({ ...action, enabled: false }));
    const issues = validateForExport(wrap(content));
    expect(issues).toEqual([expect.objectContaining({ path: 'actions', section: 'actions' })]);
  });

  it('permite cartão só com catálogo e itens sem ação desde que o WhatsApp esteja válido', () => {
    const content = validContent();
    content.actions = content.actions.map((action) => ({ ...action, enabled: false }));
    content.catalog.categories[0].items[0].action = false;
    expect(validateForExport(wrap(content))).toEqual([]);
  });
});

describe('esquema e padrões', () => {
  it('cria conteúdo vazio com os 7 botões e padrões por ramo', () => {
    const food = createEmptyContent('food');
    expect(food.actions.map((action) => action.type)).toEqual([
      'whatsapp',
      'phone',
      'instagram',
      'location',
      'website',
      'email',
      'custom',
    ]);
    expect(food.catalog.title).toBe('Menu');
    expect(food.catalog.verb).toBe('pedir');
    expect(createEmptyContent('beauty').catalog.verb).toBe('agendar');
    expect(createEmptyContent('services').catalog.title).toBe('Serviços');
    expect(SEGMENTS).toEqual(['beauty', 'services', 'food', 'digital', 'independent', 'other']);
  });

  it('começa com apenas o WhatsApp ligado por padrão', () => {
    const content = createEmptyContent('beauty');
    expect(content.actions.filter((action) => action.enabled).map((action) => action.type)).toEqual(['whatsapp']);
  });

  it('novos campos de personalização começam nos padrões seguros', () => {
    const content = createEmptyContent('beauty');
    expect(content.signature).toBeNull();
    expect(content.textScale).toBe('amplo');
    expect(content.actionColumns).toBeNull();
    expect([content.coverPhotoFocusX, content.coverPhotoFocusY, content.coverPhotoZoom]).toEqual([50, 50, 1]);
  });

  it('permite vários links livres com ids próprios, dentro do limite de 5 ativos', () => {
    const content = validContent();
    content.actions = [
      ...content.actions.map((action) => ({ ...action, enabled: action.type === 'whatsapp' })),
      { type: 'custom', id: 'custom-1', enabled: true, label: 'Cardápio', value: 'https://exemplo.com/menu' },
      { type: 'custom', id: 'custom-2', enabled: true, label: 'Pix', value: 'https://exemplo.com/pix' },
    ];
    const parsed = cardContentSchema.safeParse(content);
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.actions.filter((action) => action.type === 'custom')).toHaveLength(3);

    const duplicated = {
      ...content,
      actions: content.actions.concat([{ type: 'custom', id: 'custom-1', enabled: false, label: 'Repetido', value: 'https://exemplo.com' }]),
    };
    expect(cardContentSchema.safeParse(duplicated).success).toBe(false);

    const tooManyCustom = {
      ...content,
      actions: content.actions
        .filter((action) => action.type !== 'custom')
        .concat(
          Array.from({ length: 6 }, (_, index) => ({
            type: 'custom',
            id: `custom-${index + 10}`,
            enabled: false,
            label: `Link ${index}`,
            value: 'https://exemplo.com',
          })),
        ),
    };
    expect(cardContentSchema.safeParse(tooManyCustom).success).toBe(false);
  });

  it('aceita a preferência de 1 ou 2 colunas de botões (ou padrão do modelo)', () => {
    const content = validContent();
    expect(cardContentSchema.safeParse({ ...content, actionColumns: 1 }).success).toBe(true);
    expect(cardContentSchema.safeParse({ ...content, actionColumns: 2 }).success).toBe(true);
    expect(cardContentSchema.safeParse({ ...content, actionColumns: 3 }).success).toBe(false);
  });

  it('valida os limites dos novos campos de personalização', () => {
    const content = validContent();
    expect(cardContentSchema.safeParse(content).success).toBe(true);
    expect(cardContentSchema.safeParse({ ...content, signature: 'x'.repeat(LIMITS.signature + 1) }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, textScale: 'gigante' }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, coverPhotoZoom: 0.5 }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, coverPhotoZoom: 4 }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, coverPhotoFocusX: 120 }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, textScale: 'compacto' }).success).toBe(false);
    expect(cardContentSchema.safeParse({ ...content, textScale: 'maximo' }).success).toBe(true);
    expect(cardContentSchema.safeParse({ ...content, textScale: 'maior' }).success).toBe(true);
    expect(cardContentSchema.safeParse({ ...content, signature: '', textScale: 'amplo', coverPhotoZoom: 1.8 }).success).toBe(true);
  });

  it('rejeita mais de 5 botões ativos', () => {
    const content = validContent();
    content.actions = content.actions.map((action, index) => ({ ...action, enabled: index < 6 }));
    expect(cardContentSchema.safeParse(content).success).toBe(false);
  });

  it('limita categorias e itens', () => {
    const content = validContent();
    content.catalog.categories = Array.from({ length: LIMITS.maxCategories + 1 }, (_, index) =>
      createCategory({ name: `Cat ${index}`, items: [createItem({ name: 'Item' })] }),
    );
    expect(cardContentSchema.safeParse(content).success).toBe(false);
  });

  it('normaliza campos com espaços nas pontas', () => {
    const content = validContent();
    content.businessName = '  Studio Íris  ';
    const parsed = cardContentSchema.parse(content);
    expect(parsed.businessName).toBe('Studio Íris');
  });
});
