import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PrintDocument } from '@/templates/print-document';
import { buildSampleRecord, buildStressRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';
import { buildCardRenderModel } from '@/templates/render-model';
import { getFamily } from '@/templates/registry';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Amostra de modelo',
  robots: { index: false, follow: false, nocache: true },
};

function samplesEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_SAMPLE_RENDER === '1';
}

export default async function SampleRenderPage({
  params,
  searchParams,
}: {
  params: Promise<{ family: string; finish: string }>;
  searchParams: Promise<{ fixture?: string }>;
}) {
  if (!samplesEnabled()) notFound();

  const { family: familyKey, finish } = await params;
  const { fixture } = await searchParams;
  const family = getFamily(familyKey);
  if (!family || !family.finishes.some((item) => item.key === finish)) notFound();

  const record =
    fixture === 'stress'
      ? buildStressRecord(family.universe, family.key, finish)
      : buildSampleRecord(family.universe, family.key, finish);

  const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
  return <PrintDocument family={family} model={model} />;
}
