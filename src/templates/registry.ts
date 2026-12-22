import type { Segment } from '@/features/cards/schema';
import { apetiteFamily, apetiteFinishes } from './families/apetite';
import { assinaturaFamily, assinaturaFinishes } from './families/assinatura';
import { atelieFamily, atelieFinishes } from './families/atelie';
import { bairroFamily, bairroFinishes } from './families/bairro';
import { cafeFamily, cafeFinishes } from './families/cafe';
import { confiancaFamily, confiancaFinishes } from './families/confianca';
import { cristalFamily, cristalFinishes } from './families/cristal';
import { cuidadoFamily, cuidadoFinishes } from './families/cuidado';
import { delicadoFamily, delicadoFinishes } from './families/delicado';
import { editorialFamily, editorialFinishes } from './families/editorial';
import { estudioFamily, estudioFinishes } from './families/estudio';
import { fornoFamily, fornoFinishes } from './families/forno';
import { noirFamily, noirFinishes } from './families/noir';
import { pulsoFamily, pulsoFinishes } from './families/pulso';
import { rotaFamily, rotaFinishes } from './families/rota';
import { rotaMovelFamily, rotaMovelFinishes } from './families/rota-movel';
import { tecnicoFamily, tecnicoFinishes } from './families/tecnico';
import { urbanoFamily, urbanoFinishes } from './families/urbano';
import type { FamilyDefinition, TemplateFinish, Universe } from './types';

/** Todas as famílias na ordem da galeria. Novas coleções entram aqui. */
export const FAMILIES: FamilyDefinition[] = [
  editorialFamily,
  noirFamily,
  delicadoFamily,
  cristalFamily,
  confiancaFamily,
  rotaFamily,
  bairroFamily,
  tecnicoFamily,
  apetiteFamily,
  urbanoFamily,
  cafeFamily,
  fornoFamily,
  pulsoFamily,
  estudioFamily,
  assinaturaFamily,
  cuidadoFamily,
  atelieFamily,
  rotaMovelFamily,
];

export const FAMILY_MAP: ReadonlyMap<string, FamilyDefinition> = new Map(FAMILIES.map((family) => [family.key, family]));

/** Tokens completos de cada acabamento (paleta, fontes, raio, motivo visual) por família. */
export const FINISH_TOKENS: Readonly<Record<string, TemplateFinish[]>> = {
  editorial: editorialFinishes,
  noir: noirFinishes,
  delicado: delicadoFinishes,
  cristal: cristalFinishes,
  confianca: confiancaFinishes,
  rota: rotaFinishes,
  bairro: bairroFinishes,
  tecnico: tecnicoFinishes,
  apetite: apetiteFinishes,
  urbano: urbanoFinishes,
  cafe: cafeFinishes,
  forno: fornoFinishes,
  pulso: pulsoFinishes,
  estudio: estudioFinishes,
  assinatura: assinaturaFinishes,
  cuidado: cuidadoFinishes,
  atelie: atelieFinishes,
  'rota-movel': rotaMovelFinishes,
};

/** Devolve os tokens do acabamento (ou o primeiro da família, se a chave não existir). */
export function getFinishDefinition(familyKey: string, finishKey: string): TemplateFinish {
  const family = getFamilyOrFallback(familyKey);
  const finish = resolveFinishKey(family, finishKey);
  const finishes = FINISH_TOKENS[family.key] ?? editorialFinishes;
  return finishes.find((item) => item.key === finish) ?? finishes[0];
}

export const UNIVERSE_LABELS: Record<Universe, string> = {
  beauty: 'Beleza e estética',
  services: 'Serviços do bairro',
  food: 'Alimentação',
  digital: 'Serviços digitais & criadores',
  independent: 'Autônomos & a domicílio',
};

export function universeForSegment(segment: Segment): Universe | null {
  if (
    segment === 'beauty' ||
    segment === 'services' ||
    segment === 'food' ||
    segment === 'digital' ||
    segment === 'independent'
  ) {
    return segment;
  }
  return null;
}

export function segmentForUniverse(universe: Universe): Segment {
  return universe;
}

export function getFamily(key: string): FamilyDefinition | undefined {
  return FAMILY_MAP.get(key);
}

export function getFamilyOrFallback(key: string): FamilyDefinition {
  return FAMILY_MAP.get(key) ?? FAMILIES[0];
}

export function resolveFinishKey(family: FamilyDefinition, finishKey: string): string {
  return family.finishes.some((finish) => finish.key === finishKey) ? finishKey : family.finishes[0].key;
}

export function isValidModel(familyKey: string, finishKey: string): boolean {
  const family = FAMILY_MAP.get(familyKey);
  return Boolean(family && family.finishes.some((finish) => finish.key === finishKey));
}

export function galleryThumbnailPath(familyKey: string, finishKey: string): string {
  return `/gallery/${familyKey}--${finishKey}.webp`;
}

export interface GalleryModel {
  id: string;
  familyKey: string;
  finishKey: string;
  familyName: string;
  finishName: string;
  universe: Universe;
  tagline: string;
  description: string;
  bestFor: string;
  thumbnail: string;
  suggested: boolean;
}

/**
 * Lista os modelos (família × acabamento). Quando um ramo é informado,
 * os modelos do universo correspondente vêm primeiro, sem esconder os demais.
 */
export function listGalleryModels(segment?: Segment): GalleryModel[] {
  const universe = segment ? universeForSegment(segment) : null;
  const models: GalleryModel[] = [];
  for (const family of FAMILIES) {
    for (const finish of family.finishes) {
      models.push({
        id: `${family.key}:${finish.key}`,
        familyKey: family.key,
        finishKey: finish.key,
        familyName: family.name,
        finishName: finish.name,
        universe: family.universe,
        tagline: family.tagline,
        description: family.description,
        bestFor: family.bestFor,
        thumbnail: galleryThumbnailPath(family.key, finish.key),
        suggested: universe !== null && family.universe === universe,
      });
    }
  }
  if (!universe) return models;
  return [...models.filter((model) => model.suggested), ...models.filter((model) => !model.suggested)];
}

export function listFamilies(segment?: Segment): FamilyDefinition[] {
  const universe = segment ? universeForSegment(segment) : null;
  if (!universe) return FAMILIES;
  return [...FAMILIES.filter((family) => family.universe === universe), ...FAMILIES.filter((family) => family.universe !== universe)];
}
