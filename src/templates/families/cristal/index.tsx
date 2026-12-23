import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'lavanda',
    name: 'Lavanda',
    swatch: ['#EEEAFB', '#4E3FB5', '#EE7F52'],
    palette: {
      bg: '#EEEAFB',
      bgAlt: '#E2DBF7',
      surface: '#FAF8FF',
      ink: '#211B3B',
      inkSoft: '#443B66',
      muted: '#6A6488',
      accent: '#4E3FB5',
      accentInk: '#F8F6FF',
      accentSoft: '#DCD4F5',
      line: '#CEC4EC',
      highlight: '#EE7F52',
      highlightInk: '#2B160D',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 14,
    catalogVariant: 'bold',
    decoration: 'blocks',
  },
  {
    key: 'terracota',
    name: 'Terracota',
    swatch: ['#F9EAE2', '#B85435', '#3F4F9E'],
    palette: {
      bg: '#F9EAE2',
      bgAlt: '#F1D6C7',
      surface: '#FFF9F5',
      ink: '#32201A',
      inkSoft: '#5B3D32',
      muted: '#7C6357',
      accent: '#B45234',
      accentInk: '#FFF8F4',
      accentSoft: '#F0D3C3',
      line: '#E4C6B6',
      highlight: '#3F4F9E',
      highlightInk: '#F4F5FF',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 14,
    catalogVariant: 'bold',
    decoration: 'blocks',
  },
  {
    key: 'areia',
    name: 'Areia',
    swatch: ['#F3EFE5', '#236C66', '#E19C3D'],
    palette: {
      bg: '#F3EFE5',
      bgAlt: '#E7E0D0',
      surface: '#FCFAF4',
      ink: '#1E2D2B',
      inkSoft: '#3E5350',
      muted: '#606E6B',
      accent: '#236C66',
      accentInk: '#F4FFFC',
      accentSoft: '#CFE2DD',
      line: '#C7D5CF',
      highlight: '#E19C3D',
      highlightInk: '#2A1B08',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 14,
    catalogVariant: 'bold',
    decoration: 'blocks',
  },
  {
    key: 'grafite',
    name: 'Grafite',
    swatch: ['#1D2030', '#C6B3FF', '#FF9C70'],
    palette: {
      bg: '#1D2030',
      bgAlt: '#262A3D',
      surface: '#25293B',
      ink: '#F1F0FA',
      inkSoft: '#C9C7DB',
      muted: '#9290AA',
      accent: '#C6B3FF',
      accentInk: '#1A1730',
      accentSoft: '#343050',
      line: '#3E3B5C',
      highlight: '#FF9C70',
      highlightInk: '#2A130A',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 14,
    catalogVariant: 'bold',
    decoration: 'blocks',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function CristalCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-cristal tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-cristal__inner">
        <header className="f-cristal__top">
          <div className="f-cristal__brand">
            {cover.logoSrc ? (
              <span className="f-cristal__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-cristal__topmono">{cover.monogram}</span>
            )}
            <span className="f-cristal__toplabel">Cartão digital</span>
          </div>
          <span className="f-cristal__topmeta" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </header>

        <div className="f-cristal__hero" data-cover-hero>
          <div className="f-cristal__figure">
            <div className="f-cristal__block" aria-hidden="true" />
          <div className="f-cristal__corner" aria-hidden="true" />
          <div className="f-cristal__dots" aria-hidden="true" />
          <div className="f-cristal__photo">
            {cover.coverPhotoSrc ? (
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-cristal__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
          </div>
            <span className="f-cristal__stamp" aria-hidden="true">
              CARTÃO
              <br />
              DIGITAL
            </span>
          </div>
        </div>

        <div className="f-cristal__identity" data-cover-identity>
          {cover.categoryLabel ? (
            <p className="f-cristal__category">
              <span aria-hidden="true" />
              {cover.categoryLabel}
            </p>
          ) : null}
          <h1 className="f-cristal__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-cristal__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-cristal__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-cristal__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-cristal__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-cristal__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-cristal__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-cristal__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-cristal__action is-primary">
                  <span className="f-cristal__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-cristal__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-cristal__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-cristal__info" />

          <footer className="f-cristal__foot">
            <span className="f-cristal__footbrand">
              <i aria-hidden="true" />
              <span className="f-cover-foot-name">{cover.businessName}</span>
            </span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function CristalIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function CristalCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const cristalFamily: FamilyDefinition = {
  key: 'cristal',
  name: 'Cristal',
  universe: 'beauty',
  tagline: 'Geométrico, moderno e cheio de atitude.',
  description: 'Blocos recortados, tipografia forte e contraste marcante. Para marcas jovens que querem parecer contemporâneas.',
  bestFor: 'Estúdios modernos, nail designers, barbearias, tatuagem',
  finishes: summarizeFinishes(FINISHES),
  Cover: CristalCover,
  IndexPage: CristalIndex,
  CatalogPage: CristalCatalog,
};

export { FINISHES as cristalFinishes };
