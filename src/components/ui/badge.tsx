import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'accent' | 'sun' | 'danger' | 'outline';

const tones: Record<Tone, string> = {
  neutral: 'bg-ink/[0.06] text-ink/75',
  accent: 'bg-accent-soft text-accent-strong',
  sun: 'bg-sun/25 text-[#6b4a08]',
  danger: 'bg-danger-soft text-danger',
  outline: 'border border-line bg-transparent text-muted',
};

export function Badge({ className, tone = 'neutral', ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-wide', tones[tone], className)}
      {...props}
    />
  );
}
