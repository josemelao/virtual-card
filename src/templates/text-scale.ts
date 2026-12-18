import type { TextScale } from '@/features/cards/schema';
import type { CssVars } from './types';

/** Multiplicadores aplicados aos textos secundários (descrição, informações, rótulos de botões e catálogo). */
export const TEXT_SCALE_FACTORS: Record<TextScale, number> = {
  compacto: 0.92,
  padrao: 1,
  amplo: 1.18,
};

export const TEXT_SCALE_OPTIONS: { value: TextScale; label: string; description: string }[] = [
  { value: 'compacto', label: 'Compacto', description: 'Textos secundários ~8% menores; ajuda quando há muito conteúdo.' },
  { value: 'padrao', label: 'Padrão', description: 'Equilíbrio original de cada modelo.' },
  { value: 'amplo', label: 'Amplo', description: 'Textos secundários ~18% maiores para ler melhor no celular.' },
];

/** Variáveis CSS que herdam para todas as páginas do cartão (capa, sumário, catálogo e prévia). */
export function textScaleCssVars(scale: TextScale | undefined): CssVars {
  return { '--text-scale': TEXT_SCALE_FACTORS[scale ?? 'padrao'] ?? 1 };
}

/** Estilo inline da foto de capa: ponto focal + zoom, compartilhado por todos os modelos e pela página web. */
export function coverPhotoStyle(cover: { coverPhotoFocus: { x: number; y: number; zoom: number } }) {
  const { x, y, zoom } = cover.coverPhotoFocus;
  return {
    objectPosition: `${x}% ${y}%`,
    transform: zoom > 1 ? `scale(${zoom})` : undefined,
    transformOrigin: `${x}% ${y}%`,
  };
}
