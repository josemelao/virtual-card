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
    key: 'marinho',
    name: 'Marinho',
    swatch: ['#0E1B2C', '#C9A45C', '#E7D7B7'],
    palette: {
      bg: '#0E1B2C',
      bgAlt: '#172A42',
      surface: '#15263C',
      ink: '#F7F1E5',
      inkSoft: '#D9D2C4',
      muted: '#A9B4C4',
      accent: '#C9A45C',
      accentInk: '#0E1B2C',
      accentSoft: '#1C2E45',
      line: '#273B55',
      highlight: '#E7D7B7',
      highlightInk: '#1A1408',
    },
    fonts: { heading: 'Playfair Display', body: 'Lora' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 6,
    catalogVariant: 'menu',
    decoration: 'crest',
  },
  {
    key: 'borgonha',
    name: 'Borgonha',
    swatch: ['#471722', '#D6A75B', '#E8C98F'],
    palette: {
      bg: '#471722',
      bgAlt: '#5B2230',
      surface: '#521B28',
      ink: '#F9F0E3',
      inkSoft: '#E4CDBF',
      muted: '#C9AEAD',
      accent: '#D6A75B',
      accentInk: '#3A1019',
      accentSoft: '#5E2432',
      line: '#6B3140',
      highlight: '#E8C98F',
      highlightInk: '#2B1608',
    },
    fonts: { heading: 'DM Serif Display', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 6,
    catalogVariant: 'menu',
    decoration: 'crest',
  },
  {
    key: 'pedra',
    name: 'Pedra',
    swatch: ['#ECEAE4', '#A2653B', '#C7A17A'],
    palette: {
      bg: '#ECEAE4',
      bgAlt: '#E0DDD5',
      surface: '#F8F6F1',
      ink: '#202328',
      inkSoft: '#3D4045',
      muted: '#63666A',
      accent: '#965A32',
      accentInk: '#FFFDF8',
      accentSoft: '#DCD8CF',
      line: '#CFCAC0',
      highlight: '#B98A5E',
      highlightInk: '#221407',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 6,
    catalogVariant: 'menu',
    decoration: 'crest',
  },
  {
    key: 'esmeralda',
    name: 'Esmeralda',
    swatch: ['#103028', '#CDB173', '#DCC48D'],
    palette: {
      bg: '#103028',
      bgAlt: '#1A4035',
      surface: '#183B31',
      ink: '#F2E8D2',
      inkSoft: '#D9CFB8',
      muted: '#A8BFB0',
      accent: '#CDB173',
      accentInk: '#0E2A23',
      accentSoft: '#1C4339',
      line: '#2C5548',
      highlight: '#DCC48D',
      highlightInk: '#1D1608',
    },
    fonts: { heading: 'Playfair Display', body: 'Lora' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 6,
    catalogVariant: 'menu',
    decoration: 'crest',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function AssinaturaCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const singleColumn = cover.actionColumns === 1 || totalActions === 1;
  const t = cover.modelTexts;

  return (
    <PageFrame
      id="capa"
      className={`f-page f-assinatura tp-cat-${finish.catalogVariant}`}
      style={coverCssVars(finish, cover)}
      data-density={cover.density} data-page-kind="cover"
      data-name-size={nameSize}
    >
      <div className="f-assinatura__rule" aria-hidden="true" />
      <div className="f-assinatura__inner">
        <header className="f-assinatura__top">
          <span className="f-assinatura__line" aria-hidden="true" />
          {t.kicker ? <span className="f-assinatura__kicker">{t.kicker}</span> : null}
          <span className="f-assinatura__line" aria-hidden="true" />
        </header>

        <div className="f-assinatura__hero" data-cover-hero>
          {cover.coverPhotoSrc ? (
            <div className="f-assinatura__portrait">
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
              <div className="f-assinatura__portraitCrestWrap">
                {cover.logoSrc ? (
                  <span className="f-assinatura__portraitCrest" data-logo-frame>
                    <img src={cover.logoSrc} alt="" data-logo />
                  </span>
                ) : (
                  <span className="f-assinatura__portraitCrest f-assinatura__portraitCrest--mono" aria-hidden="true">
                    {cover.monogram}
                  </span>
                )}
                <span className="f-assinatura__crestDot" aria-hidden="true" />
              </div>
            </div>
          ) : (
            <div className="f-assinatura__crestWrap">
              {cover.logoSrc ? (
                <span className="f-assinatura__crest" data-logo-frame>
                  <img src={cover.logoSrc} alt="" data-logo />
                </span>
              ) : (
                <span className="f-assinatura__crest f-assinatura__crest--mono" aria-hidden="true">
                  {cover.monogram}
                </span>
              )}
              <span className="f-assinatura__crestDot" aria-hidden="true" />
            </div>
          )}
          {t.credential ? <p className="f-assinatura__credential">{t.credential}</p> : null}
        </div>

        <div className="f-assinatura__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-assinatura__cat">{cover.categoryLabel}</p> : null}
          <h1 className="f-assinatura__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-assinatura__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-assinatura__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div className={`f-assinatura__actions${singleColumn ? ' f-assinatura__actions--single' : ''}`}>
              {cover.actions.map((action, index) => (
                <a key={action.key} href={action.href} className={`f-assinatura__action${index === 0 ? ' is-primary' : ''}`}>
                  <span className="f-assinatura__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-assinatura__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-assinatura__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className={`f-assinatura__action${cover.actions.length === 0 ? ' is-primary' : ''}`}>
                  <span className="f-assinatura__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-assinatura__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-assinatura__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-assinatura__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function AssinaturaIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function AssinaturaCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const assinaturaFinishes = FINISHES;

export const assinaturaFamily: FamilyDefinition = {
  key: 'assinatura',
  name: 'Assinatura',
  universe: 'digital',
  tagline: 'Brasão central e tipografia serifada de autoridade.',
  description: 'Capa simétrica com brasão, linha superior, registro profissional opcional e botões retangulares.',
  bestFor: 'Advogados, contadores, consultores, coaches e financistas.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: AssinaturaCover,
  IndexPage: AssinaturaIndex,
  CatalogPage: AssinaturaCatalog,
};
