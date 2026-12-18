import type { PublicationSnapshot, PublishableDoc } from './schema';

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      if (record[key] !== undefined) sorted[key] = sortValue(record[key]);
    }
    return sorted;
  }
  return value;
}

/** JSON estável (ordem das chaves não importa), para comparar rascunho e snapshot com segurança. */
export function serializePublishable(doc: PublishableDoc): string {
  return JSON.stringify(
    sortValue({
      segment: doc.segment,
      familyKey: doc.familyKey,
      finishKey: doc.finishKey,
      content: doc.content,
    }),
  );
}

/** Indica se a versão publicada é idêntica ao documento atual do editor. */
export function isPublicationInSync(publication: PublicationSnapshot | null, doc: PublishableDoc): boolean {
  if (!publication) return false;
  return (
    serializePublishable({
      segment: publication.segment,
      familyKey: publication.familyKey,
      finishKey: publication.finishKey,
      content: publication.content,
    }) === serializePublishable(doc)
  );
}
