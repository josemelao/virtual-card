import 'server-only';
import sharp, { type Metadata } from 'sharp';
import type { SupabaseClient } from '@supabase/supabase-js';
import { LIMITS, type AssetRef, type CardContent } from './schema';

export const ASSET_USAGES = ['logo', 'cover', 'item'] as const;
export type AssetUsage = (typeof ASSET_USAGES)[number];

export class AssetError extends Error {
  code: 'invalid_type' | 'too_large' | 'unreadable';
  constructor(code: AssetError['code'], message: string) {
    super(message);
    this.name = 'AssetError';
    this.code = code;
  }
}

const MAX_EDGE: Record<AssetUsage, number> = {
  logo: 640,
  cover: 1600,
  item: 640,
};

const QUALITY: Record<AssetUsage, number> = {
  logo: 86,
  cover: 82,
  item: 80,
};

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
}

/**
 * Valida de verdade o conteúdo (não confia no tipo declarado), corrige orientação,
 * redimensiona e reencoda como WebP. SVG, GIF, PDF e arquivos corrompidos são recusados.
 */
export async function processImage(input: Buffer, usage: AssetUsage): Promise<ProcessedImage> {
  if (!Buffer.isBuffer(input) || input.length === 0) {
    throw new AssetError('unreadable', 'Arquivo vazio ou ilegível.');
  }
  if (input.length > LIMITS.maxUploadBytes) {
    throw new AssetError('too_large', 'A imagem passa de 5 MB. Escolha um arquivo menor.');
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(input, { limitInputPixels: LIMITS.maxImagePixels, failOn: 'error' }).metadata();
  } catch {
    throw new AssetError('unreadable', 'Não conseguimos ler esta imagem. Use JPG, PNG ou WebP.');
  }

  const format = metadata.format;
  if (format !== 'jpeg' && format !== 'png' && format !== 'webp') {
    throw new AssetError('invalid_type', 'Formato não aceito. Envie uma imagem JPG, PNG ou WebP.');
  }
  if (!metadata.width || !metadata.height) {
    throw new AssetError('unreadable', 'Não conseguimos ler as dimensões desta imagem.');
  }
  if (metadata.width * metadata.height > LIMITS.maxImagePixels) {
    throw new AssetError('too_large', 'A imagem tem resolução grande demais. Reduza antes de enviar.');
  }

  const maxEdge = MAX_EDGE[usage];
  try {
    const { data, info } = await sharp(input, { limitInputPixels: LIMITS.maxImagePixels, failOn: 'error' })
      .rotate()
      .resize({ width: maxEdge, height: maxEdge, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY[usage], alphaQuality: 90, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    return { buffer: data, width: info.width, height: info.height };
  } catch {
    throw new AssetError('unreadable', 'Não foi possível processar esta imagem. Tente outro arquivo.');
  }
}

export interface UploadedAsset {
  ref: AssetRef;
  url: string;
}

export async function uploadCardAsset(
  client: SupabaseClient,
  userId: string,
  cardId: string,
  file: { bytes: Buffer; usage: AssetUsage },
): Promise<UploadedAsset> {
  // Confere dono do cartão antes de gravar qualquer coisa.
  const { data: card, error: cardError } = await client
    .from('cards')
    .select('id')
    .eq('id', cardId)
    .eq('user_id', userId)
    .maybeSingle();
  if (cardError || !card) throw new CardAssetForbiddenError();

  const processed = await processImage(file.bytes, file.usage);
  const path = `${userId}/${cardId}/${file.usage}-${crypto.randomUUID()}.webp`;

  const { error: uploadError } = await client.storage.from('card-assets').upload(path, processed.buffer, {
    contentType: 'image/webp',
    cacheControl: '3600',
    upsert: false,
  });
  if (uploadError) throw uploadError;

  const { data: signed, error: signError } = await client.storage.from('card-assets').createSignedUrl(path, 3600);
  if (signError || !signed) throw signError ?? new Error('Não foi possível assinar a imagem.');

  return {
    ref: { path, width: processed.width, height: processed.height },
    url: signed.signedUrl,
  };
}

export class CardAssetForbiddenError extends Error {
  constructor() {
    super('Cartão não encontrado.');
    this.name = 'CardAssetForbiddenError';
  }
}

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

/** Gera URLs assinadas temporárias para todas as imagens do cartão. */
export async function signAssetUrls(
  client: SupabaseClient,
  content: CardContent,
  expiresIn = 3600,
): Promise<Record<string, string>> {
  const paths = collectAssetPaths(content);
  if (paths.length === 0) return {};
  const { data, error } = await client.storage.from('card-assets').createSignedUrls(paths, expiresIn);
  if (error || !data) return {};
  const map: Record<string, string> = {};
  for (const entry of data) {
    if (entry.path && entry.signedUrl) map[entry.path] = entry.signedUrl;
  }
  return map;
}
