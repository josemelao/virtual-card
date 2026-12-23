import { ArrowRight, ArrowUpRight, BookOpen, Flame } from 'lucide-react';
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
    key: 'terracota',
    name: 'Terracota',
    swatch: ['#241715', '#E4794A', '#F2C14E'],
    palette: {
      bg: '#241715',
      bgAlt: '#2F1E1A',
      surface: '#31201C',
      ink: '#F9E9D8',
      inkSoft: '#E2CBB7',
      muted: '#B79C87',
      accent: '#E4794A',
      accentInk: '#241715',
      accentSoft: '#472B24',
      line: '#5A382F',
      highlight: '#F2C14E',
      highlightInk: '#2A1B05',
    },
    fonts: { heading: 'DM Serif Display', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'menu',
    decoration: 'circle',
  },
  {
    key: 'azeitona',
    name: 'Azeitona',
    swatch: ['#1D2418', '#E0B45C', '#F3EFDD'],
    palette: {
      bg: '#1D2418',
      bgAlt: '#26301F',
      surface: '#26301F',
      ink: '#F3EFDD',
      inkSoft: '#D6D6C1',
      muted: '#A3A88F',
      accent: '#E0B45C',
      accentInk: '#1D2418',
      accentSoft: '#36412D',
      line: '#44503A',
      highlight: '#E0B45C',
      highlightInk: '#1D2418',
    },
    fonts: { heading: 'DM Serif Display', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'menu',
    decoration: 'circle',
  },
  {
    key: 'vinho',
    name: 'Vinho',
    swatch: ['#2B141C', '#E9A17C', '#F9E8E8'],
    palette: {
      bg: '#2B141C',
      bgAlt: '#361A24',
      surface: '#3A1D27',
      ink: '#F9E8E8',
      inkSoft: '#E4C8CC',
      muted: '#B6959D',
      accent: '#E9A17C',
      accentInk: '#2B141C',
      accentSoft: '#4D2835',
      line: '#63394A',
      highlight: '#E9A17C',
      highlightInk: '#2B141C',
    },
    fonts: { heading: 'DM Serif Display', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'menu',
    decoration: 'circle',
  },
  {
    key: 'creme',
    name: 'Creme',
    swatch: ['#F8EDDD', '#C9512E', '#E0A93F'],
    palette: {
      bg: '#F8EDDD',
      bgAlt: '#F0E0CB',
      surface: '#FFF8EE',
      ink: '#2B1B15',
      inkSoft: '#554036',
      muted: '#7C6658',
      accent: '#BD4C2B',
      accentInk: '#FFF8EE',
      accentSoft: '#F1D9C7',
      line: '#E0C8B3',
      highlight: '#E0A93F',
      highlightInk: '#2A1B05',
    },
    fonts: { heading: 'DM Serif Display', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'menu',
    decoration: 'circle',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function FornoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-forno tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-forno__glow" aria-hidden="true" />
      <div className="f-forno__arc" aria-hidden="true" />

      <div className="f-forno__inner">
        <header className="f-forno__top">
          <div className="f-forno__brand">
            {cover.logoSrc ? (
              <span className="f-forno__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-forno__topmono">{cover.monogram}</span>
            )}
            <span className="f-forno__toplabel">Cartão digital</span>
          </div>
          <span className="f-forno__topscript" aria-hidden="true">
            direto do forno
          </span>
        </header>

        <div className="f-forno__hero" data-cover-hero>
          <div className="f-forno__figure">
            <div className="f-forno__dashring" aria-hidden="true" />
            <div className="f-forno__circle">
            {cover.coverPhotoSrc ? (
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-forno__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
          </div>
            <span className="f-forno__seal" aria-hidden="true">
              <Flame />
            </span>
          </div>
        </div>

        <div className="f-forno__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-forno__category">{cover.categoryLabel}</p> : null}
          <h1 className="f-forno__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-forno__desc tp-desc">{cover.description}</p> : null}
          <p className="f-forno__script" aria-hidden="true">
            feito no forno, para dividir à mesa
          </p>
        </div>

        <div className="f-forno__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-forno__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-forno__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-forno__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-forno__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-forno__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-forno__action is-primary">
                  <span className="f-forno__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-forno__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-forno__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-forno__info" />

          <footer className="f-forno__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function FornoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function FornoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const fornoFamily: FamilyDefinition = {
  key: 'forno',
  name: 'Forno',
  universe: 'food',
  tagline: 'Noturno, terracota e com foto em círculo.',
  description: 'Círculo grande, anel pontilhado e tipografia expressiva. Tem clima de pizzaria à noite, com cheiro de forno a lenha.',
  bestFor: 'Pizzarias, italianas, esfiharias, restaurantes noturnos',
  finishes: summarizeFinishes(FINISHES),
  Cover: FornoCover,
  IndexPage: FornoIndex,
  CatalogPage: FornoCatalog,
};

export { FINISHES as fornoFinishes };
