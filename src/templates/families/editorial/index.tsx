import { ArrowRight, ArrowUpRight, BookOpen, Clock, MapPin, Sparkles } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';
import styles from './editorial.module.css';

const FINISHES: TemplateFinish[] = [
  {
    key: 'marfim',
    name: 'Marfim',
    swatch: ['#F8F3EA', '#B65A41', '#D9A441'],
    palette: {
      bg: '#F8F3EA',
      bgAlt: '#EFE5D8',
      surface: '#FFFCF7',
      ink: '#2B241D',
      inkSoft: '#4D4339',
      muted: '#786B5C',
      accent: '#AF563E',
      accentInk: '#FFF8F1',
      accentSoft: '#F0DCD0',
      line: '#DCCFC0',
      highlight: '#D9A441',
      highlightInk: '#2B241D',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 999,
    catalogVariant: 'linen',
    decoration: 'arch',
  },
  {
    key: 'rosa',
    name: 'Rosé',
    swatch: ['#F8E9E4', '#A24456', '#E7B08E'],
    palette: {
      bg: '#F8E9E4',
      bgAlt: '#F0D6CF',
      surface: '#FFF9F6',
      ink: '#3B2728',
      inkSoft: '#5B4345',
      muted: '#796364',
      accent: '#A24456',
      accentInk: '#FFF7F4',
      accentSoft: '#F1D6D8',
      line: '#E3C9C5',
      highlight: '#E7B08E',
      highlightInk: '#3B2728',
    },
    fonts: { heading: 'Playfair Display', body: 'Plus Jakarta Sans' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 22,
    catalogVariant: 'linen',
    decoration: 'arch',
  },
  {
    key: 'oliva',
    name: 'Oliva',
    swatch: ['#EFF0E4', '#557049', '#D7A25C'],
    palette: {
      bg: '#EFF0E4',
      bgAlt: '#E1E4D1',
      surface: '#FAFAF3',
      ink: '#273025',
      inkSoft: '#445040',
      muted: '#656D5D',
      accent: '#557049',
      accentInk: '#F8FAF2',
      accentSoft: '#DCE3CF',
      line: '#CDD3BE',
      highlight: '#D7A25C',
      highlightInk: '#2B241D',
    },
    fonts: { heading: 'Fraunces', body: 'Sora' },
    headingWeight: 500,
    bodyWeight: 500,
    style: { '--body-text-adjust': 0.94 },
    radius: 20,
    catalogVariant: 'linen',
    decoration: 'arch',
  },
  {
    key: 'cacau',
    name: 'Cacau',
    swatch: ['#2B201C', '#E3A97F', '#F8EDE2'],
    palette: {
      bg: '#2B201C',
      bgAlt: '#3A2B25',
      surface: '#382A24',
      ink: '#F8EDE2',
      inkSoft: '#E2CDBD',
      muted: '#B79D8B',
      accent: '#E3A97F',
      accentInk: '#2A1B15',
      accentSoft: '#4A352C',
      line: '#5A463D',
      highlight: '#E3A97F',
      highlightInk: '#2A1B15',
    },
    fonts: { heading: 'Playfair Display', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 999,
    catalogVariant: 'linen',
    decoration: 'arch',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function EditorialCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const pad = (value: number) => String(value).padStart(2, '0');
  const hasInfo = Boolean(cover.hours || cover.address || cover.notes);

  return (
    <PageFrame id="capa" className={`${styles.page} tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className={styles.top}>
        {cover.logoSrc ? <img className={styles.logo} src={cover.logoSrc} alt="" data-logo /> : <span className={styles.topMono}>{cover.monogram}</span>}
        <span className={styles.topLabel}>Cartão digital</span>
      </div>

      <div className={styles.heroWrap} data-cover-hero>
        <div className={styles.heroFigure}>
          <div className={styles.archBack} aria-hidden="true" />
        <div className={styles.arch}>
          {cover.coverPhotoSrc ? (
            <img className={styles.archImg} src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
          ) : (
            <div className={styles.archFallback}>
              <span className={styles.archMono}>{cover.monogram}</span>
            </div>
          )}
        </div>
          <div className={`${styles.medallion} ${cover.logoSrc ? styles.medallionWithLogo : ''}`} data-logo-frame>
            {cover.logoSrc ? <img className={styles.medallionLogo} src={cover.logoSrc} alt="" data-logo /> : <span>{cover.monogram}</span>}
          </div>
        </div>
      </div>

      <div className={styles.identity} data-cover-identity>
        {cover.categoryLabel ? <p className={styles.category}>{cover.categoryLabel}</p> : null}
        <h1 className={`${styles.name} tp-clamp-2`}>{cover.businessName}</h1>
        {cover.description ? <p className={`${styles.description} tp-desc`}>{cover.description}</p> : null}
      </div>

      <div className={styles.bottom} data-cover-bottom>
        {cover.actions.length > 0 || cover.catalogCta ? (
          <div className={styles.actions}>
            {cover.actions.map((action, index) => (
              <a
                key={action.key}
                href={action.href}
                className={`${styles.action} ${index === 0 && !cover.catalogCta ? styles.actionPrimary : ''}`}
              >
                <span className={styles.actionIcon}>
                  <ActionIcon type={action.type} />
                </span>
                <span className={`${styles.actionLabel} tp-clamp-2`}>{action.label}</span>
                <ArrowUpRight className={styles.actionArrow} aria-hidden="true" />
              </a>
            ))}
            {cover.catalogCta ? (
              <a href={cover.catalogCta.href} className={`${styles.action} ${styles.actionCatalog}`}>
                <span className={styles.actionIcon}>
                  <BookOpen />
                </span>
                <span className={`${styles.actionLabel} tp-clamp-2`}>{cover.catalogCta.label}</span>
                <ArrowRight className={styles.actionArrow} aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}

        {hasInfo ? (
          <div className={styles.info}>
            {cover.hours ? (
              <p className={styles.infoLine}>
                <Clock aria-hidden="true" />
                <span className="tp-clamp-3">{cover.hours}</span>
              </p>
            ) : null}
            {cover.address ? (
              <p className={styles.infoLine}>
                <MapPin aria-hidden="true" />
                {cover.addressHref ? (
                  <a className={`${styles.infoLink} tp-clamp-3`} href={cover.addressHref}>
                    {cover.address}
                  </a>
                ) : (
                  <span className="tp-clamp-3">{cover.address}</span>
                )}
              </p>
            ) : null}
            {cover.notes ? (
              <p className={styles.infoLine}>
                <Sparkles aria-hidden="true" />
                <span className="tp-clamp-3">{cover.notes}</span>
              </p>
            ) : null}
          </div>
        ) : null}

        <footer className={styles.footer}>
          <span>Feito para o bairro</span>
          <span className={styles.footerDots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>
            {pad(page.pageNumber)} / {pad(page.totalPages)}
          </span>
        </footer>
      </div>
    </PageFrame>
  );
}

function EditorialIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function EditorialCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const editorialFamily: FamilyDefinition = {
  key: 'editorial',
  name: 'Editorial',
  universe: 'beauty',
  tagline: 'Delicado, com foto em arco e serifas finas.',
  description: 'Um cartão de revista: foto em arco, muito respiro e tipografia serifada. Perfeito para quem vende cuidado e beleza.',
  bestFor: 'Manicure, estúdios de beleza, estética, maquiagem',
  finishes: summarizeFinishes(FINISHES),
  Cover: EditorialCover,
  IndexPage: EditorialIndex,
  CatalogPage: EditorialCatalog,
};

export { FINISHES as editorialFinishes };
