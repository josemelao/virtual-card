import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'accent' | 'sun' | 'danger' | 'outline';

const tones: Record<Tone, string> = {
  neutral: 'bg-ink/[0.06] text-ink/80',
  accent: 'bg-accent-soft text-accent-strong',
  sun: 'border border-ink/15 bg-sun/35 text-ink',
  danger: 'bg-danger-soft text-danger',
  outline: 'border border-ink/20 bg-transparent text-muted',
};

export function Badge({ className, tone = 'neutral', ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-bold leading-none tracking-wide', tones[tone], className)}
      {...props}
    />
  );
}
