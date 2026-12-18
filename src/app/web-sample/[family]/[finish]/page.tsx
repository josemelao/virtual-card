import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WebCard } from '@/features/web-card/web-card';
import { buildWebCardModel } from '@/features/web-card/web-model';
import { buildSampleRecord, buildStressRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';
import { getFamily, getFinishDefinition } from '@/templates/registry';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Amostra da versão web',
  robots: { index: false, follow: false, nocache: true },
};

function samplesEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_SAMPLE_RENDER === '1';
}

/** Amostra da página web (mesmo componente de /c/[slug]) para testes de layout e capturas. */
export default async function WebSamplePage({
  params,
  searchParams,
}: {
  params: Promise<{ family: string; finish: string }>;
  searchParams: Promise<{ fixture?: string }>;
}) {
  if (!samplesEnabled()) notFound();

  const { family: familyKey, finish: finishKey } = await params;
  const { fixture } = await searchParams;
  const family = getFamily(familyKey);
  if (!family || !family.finishes.some((finish) => finish.key === finishKey)) notFound();

  const finish = getFinishDefinition(family.key, finishKey);
  const record =
    fixture === 'stress'
      ? buildStressRecord(family.universe, family.key, finishKey)
      : buildSampleRecord(family.universe, family.key, finishKey);
  const model = buildWebCardModel(record, SAMPLE_ASSET_URLS);

  return (
    <main>
      <WebCard familyKey={family.key} finish={finish} model={model} />
    </main>
  );
}
