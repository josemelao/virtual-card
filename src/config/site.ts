import { CATALOG_FAMILIES, TOTAL_MODELS } from '@/templates/catalog-data';

/** Números derivados do catálogo puro — nunca hardcodar "48"/"12" na UI. */
export const MODEL_COUNT = TOTAL_MODELS;
export const FAMILY_COUNT = CATALOG_FAMILIES.length;
export const FINISHES_PER_FAMILY = CATALOG_FAMILIES[0]?.finishes.length ?? 4;
