import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { resolveSignature } from '@/templates/signatures';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'lilas',
    name: 'Lilás',
    swatch: ['#F4EDF8', '#7B56B8', '#F4B860'],
    palette: {
      bg: '#F4EDF8',
      bgAlt: '#EADFF3',
      surface: '#FDFAFF',
      ink: '#2F2440',
      inkSoft: '#56456B',
      muted: '#746485',
      accent: '#7B56B8',
      accentInk: '#FCF8FF',
      accentSoft: '#E5D8F3',
      line: '#DCCDE9',
      highlight: '#F4B860',
      highlightInk: '#3A2A12',
    },
    fonts: { heading: 'Fredoka', body: 'Plus Jakarta Sans' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 30,
    catalogVariant: 'cards',
    decoration: 'blob',
  },
  {
    key: 'menta',
    name: 'Menta',
    swatch: ['#EAF4EE', '#2F8267', '#F4B860'],
    palette: {
      bg: '#EAF4EE',
      bgAlt: '#D9EBE0',
      surface: '#FAFFFC',
      ink: '#1F3A30',
      inkSoft: '#3F5F53',
      muted: '#5A7268',
      accent: '#2E7F65',
      accentInk: '#F6FFFA',
      accentSoft: '#CFE6DB',
      line: '#C4DCCF',
      highlight: '#F4B860',
      highlightInk: '#3A2A12',
    },
    fonts: { heading: 'Fredoka', body: 'Plus Jakarta Sans' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 30,
    catalogVariant: 'cards',
    decoration: 'blob',
  },
  {
    key: 'pessego',
    name: 'Pêssego',
    swatch: ['#FCEEE5', '#D66F45', '#EFB84E'],
    palette: {
      bg: '#FCEEE5',
      bgAlt: '#F7DCCB',
      surface: '#FFFBF7',
      ink: '#43291F',
      inkSoft: '#68473A',
      muted: '#82665A',
      accent: '#AB5937',
      accentInk: '#FFF9F4',
      accentSoft: '#F5D8C7',
      line: '#EACDBD',
      highlight: '#EFB84E',
      highlightInk: '#3F2B0F',
    },
    fonts: { heading: 'Fredoka', body: 'Plus Jakarta Sans' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 30,
    catalogVariant: 'cards',
    decoration: 'blob',
  },
  {
    key: 'ceu',
    name: 'Céu',
    swatch: ['#EAF2FA', '#3E7CB8', '#F4B860'],
    palette: {
      bg: '#EAF2FA',
      bgAlt: '#D9E8F6',
      surface: '#FBFDFF',
      ink: '#1E3149',
      inkSoft: '#415A77',
      muted: '#5A6D82',
      accent: '#3A75AD',
      accentInk: '#F7FBFF',
      accentSoft: '#CFE1F3',
      line: '#C5D8EA',
      highlight: '#F4B860',
      highlightInk: '#3A2A12',
    },
    fonts: { heading: 'Fredoka', body: 'Plus Jakarta Sans' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 30,
    catalogVariant: 'cards',
    decoration: 'blob',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function DelicadoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const signature = resolveSignature('delicado', cover.signature);
  return (
    <PageFrame id="capa" className={`f-page f-delicado tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-delicado__blob f-delicado__blob--a" aria-hidden="true" />
      <div className="f-delicado__blob f-delicado__blob--b" aria-hidden="true" />
      <span className="f-delicado__spark f-delicado__spark--a" aria-hidden="true">
        ✦
      </span>
      <span className="f-delicado__spark f-delicado__spark--b" aria-hidden="true">
        ✦
      </span>
      <span className="f-delicado__spark f-delicado__spark--c" aria-hidden="true">
        ✦
      </span>

      <div className="f-delicado__inner">
        <header className="f-delicado__top">
          <div className="f-delicado__brand">
            {cover.logoSrc ? <img className="f-delicado__logo" src={cover.logoSrc} alt="" data-logo /> : <span className="f-delicado__topmono">{cover.monogram}</span>}
            <span className="f-delicado__toplabel">Cartão digital</span>
          </div>
          <span className="f-delicado__topdot" aria-hidden="true" />
        </header>

        <div className="f-delicado__hero" data-cover-hero>
          <div className="f-delicado__figure">
            <div className="f-delicado__blobback" aria-hidden="true" />
            <div className="f-delicado__photo">
            {cover.coverPhotoSrc ? (
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-delicado__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
            </div>
          </div>
        </div>

        <div className="f-delicado__identity" data-cover-identity>
          <h1 className="f-delicado__name tp-clamp-2">{cover.businessName}</h1>
          {cover.categoryLabel ? <p className="f-delicado__category">{cover.categoryLabel}</p> : null}
          {cover.description ? <p className="f-delicado__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-delicado__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-delicado__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-delicado__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-delicado__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-delicado__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-delicado__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-delicado__action is-primary">
                  <span className="f-delicado__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-delicado__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-delicado__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-delicado__info" />

          <footer className="f-delicado__foot">
            {signature ? <span>{signature}</span> : null}
            <span className="f-delicado__footdot" aria-hidden="true">
              ✿
            </span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function DelicadoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function DelicadoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const delicadoFamily: FamilyDefinition = {
  key: 'delicado',
  name: 'Delicado',
  universe: 'beauty',
  tagline: 'Formas orgânicas e cores suaves, feito à mão.',
  description: 'Cantos arredondados, manchas orgânicas e tipografia redonda. Acolhedor e leve, do jeito que o seu atendimento é.',
  bestFor: 'Manicure, design de cílios, maquiagem, confeitaria autoral',
  finishes: summarizeFinishes(FINISHES),
  Cover: DelicadoCover,
  IndexPage: DelicadoIndex,
  CatalogPage: DelicadoCatalog,
};

export { FINISHES as delicadoFinishes };
