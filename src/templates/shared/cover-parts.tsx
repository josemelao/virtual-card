import { Clock, MapPin, Sparkles } from 'lucide-react';
import type { CoverModel } from '../types';

/**
 * Linhas de informação (horário, endereço clicável e observações) usadas nas capas.
 * O visual exato vem das classes globais .f-info e do modificador da família.
 * Os limites de linhas foram dimensionados para os textos máximos do esquema
 * (horário 80, endereço 120, observações 100) não serem cortados no preset Amplo.
 */
export function CoverInfo({ cover, className = '' }: { cover: CoverModel; className?: string }) {
  if (!cover.hours && !cover.address && !cover.notes) return null;
  return (
    <div className={`f-info ${className}`.trim()}>
      {cover.hours ? (
        <p className="f-info__line">
          <Clock className="f-info__icon" aria-hidden="true" />
          <span className="tp-clamp-3">{cover.hours}</span>
        </p>
      ) : null}
      {cover.address ? (
        <p className="f-info__line">
          <MapPin className="f-info__icon" aria-hidden="true" />
          {cover.addressHref ? (
            <a className="f-info__link tp-clamp-3" href={cover.addressHref}>
              {cover.address}
            </a>
          ) : (
            <span className="tp-clamp-3">{cover.address}</span>
          )}
        </p>
      ) : null}
      {cover.notes ? (
        <p className="f-info__line">
          <Sparkles className="f-info__icon" aria-hidden="true" />
          <span className="tp-clamp-3">{cover.notes}</span>
        </p>
      ) : null}
    </div>
  );
}

export function pageLabel(page: number, total: number): string {
  return `${String(page).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
}
