import type { CardContent } from './schema';

/** Todos os caminhos de imagem referenciados por um cartão (logo, capa e fotos de itens). */
export function collectAssetPaths(content: CardContent): string[] {
  const paths = new Set<string>();
  if (content.logo) paths.add(content.logo.path);
  if (content.coverPhoto) paths.add(content.coverPhoto.path);
  for (const category of content.catalog.categories) {
    for (const item of category.items) {
      if (item.photo) paths.add(item.photo.path);
    }
  }
  return [...paths];
}

/** Prefixo de pasta ao qual todas as imagens de um cartão devem pertencer. */
export function cardAssetPrefix(userId: string, cardId: string): string {
  return `${userId}/${cardId}/`;
}

/** Lista de caminhos que NÃO pertencem à pasta do cartão (deve ser vazia). */
export function foreignAssetPaths(content: CardContent, userId: string, cardId: string): string[] {
  const prefix = cardAssetPrefix(userId, cardId);
  return collectAssetPaths(content).filter((path) => !path.startsWith(prefix));
}
