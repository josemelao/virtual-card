import type { ComponentType, CSSProperties } from 'react';
import type { ActionType, Segment, TextScale } from '@/features/cards/schema';
import type { CoverDensity } from './cover-density';
import type { ResolvedModelTexts } from './model-texts';

export type Universe = 'beauty' | 'services' | 'food' | 'digital' | 'independent';

export interface FinishSummary {
  key: string;
  name: string;
  /** Três cores para o seletor da interface: fundo, tinta e destaque. */
  swatch: [string, string, string];
}

export interface FamilyMeta {
  key: string;
  name: string;
  universe: Universe;
  /** Frase curta de personalidade, exibida na galeria. */
  tagline: string;
  description: string;
  bestFor: string;
  finishes: FinishSummary[];
  /** Famílias “coringa” que funcionam bem sem foto/logo por design. */
  supportsNoMedia?: boolean;
}

export interface RenderAction {
  /** Identificador único para usar como key (links livres repetem o tipo). */
  key: string;
  type: ActionType;
  label: string;
  href: string;
}

export interface CatalogCta {
  href: string;
  label: string;
}

export interface CoverPhotoFocus {
  /** Ponto focal horizontal (0–100) usado como object-position. */
  x: number;
  /** Ponto focal vertical (0–100). */
  y: number;
  /** Zoom aplicado sobre a foto (1 = sem zoom). */
  zoom: number;
}

export interface CoverModel {
  businessName: string;
  categoryLabel: string;
  description: string;
  /** null = frase padrão da família; "" = escondida; texto = personalizada. */
  signature: string | null;
  /** Microtextos já resolvidos da família (null = não renderizar). */
  modelTexts: ResolvedModelTexts;
  /** Nível de densidade calculado a partir do conteúdo real. */
  density: CoverDensity;
  /** Escala tipográfica efetiva da capa (piso 1×; no denso, no máximo −10% do preset). */
  densityTextScale: number;
  monogram: string;
  logoSrc: string | null;
  coverPhotoSrc: string | null;
  coverPhotoFocus: CoverPhotoFocus;
  actionColumns: 1 | 2 | null;
  actions: RenderAction[];
  catalogCta: CatalogCta | null;
  hours: string;
  address: string;
  addressHref: string | null;
  notes: string;
}

export interface CatalogRenderItem {
  id: string;
  name: string;
  description: string;
  price: string | null;
  photoSrc: string | null;
  orderHref: string | null;
  orderLabel: string | null;
}

export interface CatalogRenderSection {
  categoryId: string;
  name: string;
  anchorId: string | null;
  continuation: boolean;
  items: CatalogRenderItem[];
}

export interface IndexEntry {
  categoryId: string;
  name: string;
  href: string;
  itemCount: number;
}

export interface CoverPageModel {
  kind: 'cover';
  anchorId: 'capa';
  pageNumber: 1;
  totalPages: number;
}

export interface IndexPageModel {
  kind: 'index';
  anchorId: 'catalog-index';
  pageNumber: number;
  totalPages: number;
  title: string;
  kicker: string;
  subtitle: string;
  storeName: string;
  monogram: string;
  logoSrc: string | null;
  entries: IndexEntry[];
}

export interface CatalogPageModel {
  kind: 'catalog';
  anchorId: string;
  pageNumber: number;
  totalPages: number;
  catalogTitle: string;
  storeName: string;
  monogram: string;
  logoSrc: string | null;
  sections: CatalogRenderSection[];
}

export type CardPageModel = CoverPageModel | IndexPageModel | CatalogPageModel;

export interface CardRenderModel {
  familyKey: string;
  finishKey: string;
  segment: Segment;
  textScale: TextScale;
  cover: CoverModel;
  pages: CardPageModel[];
  totalPages: number;
  indexPage: IndexPageModel | null;
  catalogPages: CatalogPageModel[];
}

export interface CoverProps {
  finishKey: string;
  cover: CoverModel;
  page: CoverPageModel;
}

export interface IndexPageProps {
  finishKey: string;
  page: IndexPageModel;
}

export interface CatalogPageProps {
  finishKey: string;
  page: CatalogPageModel;
}

export interface FamilyDefinition extends FamilyMeta {
  Cover: ComponentType<CoverProps>;
  IndexPage: ComponentType<IndexPageProps>;
  CatalogPage: ComponentType<CatalogPageProps>;
}

export type CatalogVariant = 'linen' | 'cards' | 'menu' | 'bold';

export interface FinishPalette {
  bg: string;
  bgAlt: string;
  surface: string;
  ink: string;
  inkSoft: string;
  muted: string;
  accent: string;
  accentInk: string;
  accentSoft: string;
  line: string;
  highlight: string;
  highlightInk: string;
}

/** Tokens que alimentam o visual completo de um acabamento (capa, sumário e catálogo). */
export interface TemplateFinish {
  key: string;
  name: string;
  swatch: [string, string, string];
  palette: FinishPalette;
  fonts: {
    heading: string;
    body: string;
    accent?: string;
  };
  headingWeight: number;
  bodyWeight: number;
  radius: number;
  catalogVariant: CatalogVariant;
  /** Variáveis CSS extras específicas da família. */
  style?: Record<string, string | number>;
  /** Nome do detalhe gráfico consumido pela família. */
  decoration: string;
}

export type CssVars = CSSProperties & Record<`--${string}`, string | number>;
