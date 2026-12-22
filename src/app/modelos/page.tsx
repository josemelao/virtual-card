import type { Metadata } from 'next';
import { LandingHeader } from '@/components/site/landing-header';
import { ModelsGallery } from '@/components/site/models-gallery';
import { SiteFooter } from '@/components/site/site-footer';
import { brand, getSiteUrl } from '@/config/brand';
import { FAMILY_COUNT, MODEL_COUNT } from '@/config/site';
import { getCurrentUser } from '@/lib/auth/user';
import { listGalleryModels } from '@/templates/registry';

export const metadata: Metadata = {
  title: 'Modelos de cartão digital',
  description: `Veja os ${MODEL_COUNT} modelos em ${FAMILY_COUNT} famílias visuais: beleza, serviços, alimentação e mais. Filtre por nicho, veja os acabamentos e escolha o seu.`,
  alternates: { canonical: '/modelos' },
  openGraph: {
    title: `Modelos · ${brand.name}`,
    description: `${MODEL_COUNT} cartões digitais prontos para personalizar e compartilhar no WhatsApp.`,
    url: '/modelos',
    images: [{ url: '/gallery/editorial--marfim.webp', width: 540, height: 960, alt: 'Exemplo de cartão digital' }],
  },
};

export default async function ModelsPage({
  searchParams,
}: {
  searchParams: Promise<{ modelo?: string }>;
}) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const models = listGalleryModels();
  const base = getSiteUrl();

  return (
    <div className="min-h-dvh bg-paper">
      <LandingHeader />
      <main className="container-page py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="max-w-2xl">
            <p className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-vermilion">Catálogo de modelos</p>
            <h1 className="mt-3 font-display text-[42px] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-[54px]">
              Um cartão com a cara do seu negócio.
            </h1>
            <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-muted">
              {MODEL_COUNT} modelos em {FAMILY_COUNT} famílias visuais, cada um com {models.length / FAMILY_COUNT} acabamentos. Escolha um para começar — dá para trocar depois sem perder o conteúdo.
            </p>
          </div>
          <div className="hidden rotate-2 flex-col items-end gap-1.5 lg:flex" aria-hidden="true">
            <span className="rounded-md border-2 border-vermilion px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-vermilion">
              {FAMILY_COUNT} famílias · {MODEL_COUNT} modelos
            </span>
            <span className="text-[12px] font-semibold text-muted">Todos editáveis no editor</span>
          </div>
        </div>

        <div className="mt-9">
          <ModelsGallery models={models} loggedIn={Boolean(user)} initialModel={params.modelo ?? null} />
        </div>
      </main>

      <script
        type="application/ld+json"
        // Dados estruturados simples para descoberta do catálogo.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: `Modelos · ${brand.name}`,
            url: `${base}/modelos`,
            numberOfItems: MODEL_COUNT,
          }),
        }}
      />
      <SiteFooter />
    </div>
  );
}
