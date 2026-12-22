import { describe, expect, it } from 'vitest';
import { isPublicationInSync, serializePublishable } from '@/features/publications/sync';
import { buildBeautySampleContent } from '@/templates/fixtures/sample-cards';
import type { PublicationSnapshot } from '@/features/publications/schema';

function snapshotOf(overrides: Partial<PublicationSnapshot> = {}): PublicationSnapshot {
  return {
    slug: 'studio-iris',
    segment: 'beauty',
    familyKey: 'editorial',
    finishKey: 'marfim',
    content: buildBeautySampleContent(),
    publishedAt: '2026-12-18T10:00:00.000Z',
    updatedAt: '2026-12-18T10:00:00.000Z',
    ...overrides,
  };
}

function docOf(publication: PublicationSnapshot) {
  return {
    segment: publication.segment,
    familyKey: publication.familyKey,
    finishKey: publication.finishKey,
    content: publication.content,
  };
}

describe('sincronização rascunho × publicação', () => {
  it('considera em sincronia quando conteúdo e modelo são iguais, mesmo com chaves em ordem diferente', () => {
    const publication = snapshotOf();
    const travel = { ...docOf(publication) };

    // Simula o JSONB do Postgres devolvendo as chaves em outra ordem.
    const content = publication.content;
    const reordered = {
      notes: content.notes,
      address: content.address,
      hours: content.hours,
      catalog: {
        categories: content.catalog.categories.map((category) => ({
          items: category.items.map((item) => ({ action: item.action, photo: item.photo, priceCents: item.priceCents, description: item.description, name: item.name, id: item.id })),
          name: category.name,
          id: category.id,
        })),
        verb: content.catalog.verb,
        title: content.catalog.title,
        enabled: content.catalog.enabled,
      },
      actions: content.actions.map((action) => ({ value: action.value, label: action.label, enabled: action.enabled, type: action.type })),
      coverPhoto: content.coverPhoto,
      coverPhotoFocusX: content.coverPhotoFocusX,
      coverPhotoFocusY: content.coverPhotoFocusY,
      coverPhotoZoom: content.coverPhotoZoom,
      actionColumns: content.actionColumns,
      logo: content.logo,
      description: content.description,
      signature: content.signature,
      modelTexts: content.modelTexts,
      textScale: content.textScale,
      categoryLabel: content.categoryLabel,
      businessName: content.businessName,
    };
    const other = { ...travel, content: reordered as typeof content };
    expect(serializePublishable(other)).toBe(serializePublishable(docOf(publication)));
    expect(isPublicationInSync(publication, other)).toBe(true);
  });

  it('detecta alterações no conteúdo, no modelo ou no acabamento', () => {
    const publication = snapshotOf();
    const doc = docOf(publication);

    expect(isPublicationInSync(publication, { ...doc, finishKey: 'rosa' })).toBe(false);
    expect(isPublicationInSync(publication, { ...doc, familyKey: 'noir' })).toBe(false);
    expect(isPublicationInSync(publication, { ...doc, segment: 'services' })).toBe(false);

    const changed = { ...doc, content: { ...doc.content, businessName: 'Studio Íris Prime' } };
    expect(isPublicationInSync(publication, changed)).toBe(false);

    const changedItem = {
      ...doc,
      content: {
        ...doc.content,
        catalog: {
          ...doc.content.catalog,
          categories: doc.content.catalog.categories.map((category, index) =>
            index === 0
              ? { ...category, items: category.items.map((item, itemIndex) => (itemIndex === 0 ? { ...item, priceCents: 9990 } : item)) }
              : category,
          ),
        },
      },
    };
    expect(isPublicationInSync(publication, changedItem)).toBe(false);
  });

  it('sem publicação, não há sincronia', () => {
    const publication = snapshotOf();
    expect(isPublicationInSync(null, docOf(publication))).toBe(false);
  });
});
