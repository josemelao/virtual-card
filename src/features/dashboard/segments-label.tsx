import type { Segment } from '@/features/cards/schema';
import { SEGMENT_LABELS } from '@/features/cards/schema';

export function SegmentsLabel({ segment }: { segment: Segment }) {
  return <span>{SEGMENT_LABELS[segment] ?? 'Outro ramo'}</span>;
}
