import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TEXT_SCALES, type TextScale } from '@/features/cards/schema';
import { PrintDocument } from '@/templates/print-document';
import {
  buildCapsRecord,
  buildMinimalRecord,
  buildSampleRecord,
  buildShortRecord,
  buildStressRecord,
  SAMPLE_ASSET_URLS,
} from '@/templates/fixtures/sample-cards';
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
  searchParams: Promise<{ fixture?: string; scale?: string; logo?: string; crop?: string; columns?: string }>;
}) {
  if (!samplesEnabled()) notFound();

  const { family: familyKey, finish } = await params;
  const { fixture, scale, logo, crop, columns } = await searchParams;
  const family = getFamily(familyKey);
  if (!family || !family.finishes.some((item) => item.key === finish)) notFound();

  const record =
    fixture === 'stress'
      ? buildStressRecord(family.universe, family.key, finish)
      : fixture === 'short'
        ? buildShortRecord(family.universe, family.key, finish)
        : fixture === 'caps'
          ? buildCapsRecord(family.universe, family.key, finish)
          : fixture === 'minimal'
            ? buildMinimalRecord(family.universe, family.key, finish)
            : buildSampleRecord(family.universe, family.key, finish);
  if (scale && (TEXT_SCALES as readonly string[]).includes(scale)) {
    record.content.textScale = scale as TextScale;
  }
  if (logo === '1') {
    record.content.logo = { path: 'sample/beauty-makeup.jpg', width: 700, height: 700 };
  }
  if (crop === '1') {
    record.content.coverPhotoFocusX = 20;
    record.content.coverPhotoFocusY = 80;
    record.content.coverPhotoZoom = 1.8;
  }
  if (columns === '1' || columns === '2') {
    record.content.actionColumns = columns === '1' ? 1 : 2;
  }

  const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
  return <PrintDocument family={family} model={model} />;
}
