'use client';

import type { ReactNode } from 'react';
import { HelpTip } from '@/components/ui/help-tip';
import { cn } from '@/lib/utils';

export function PanelIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-[25px] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
      <p className="mt-1 max-w-[48ch] text-[13px] leading-relaxed text-muted">{description}</p>
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  count,
  children,
  className,
  optional,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  count?: { value: number; max: number };
  children: ReactNode;
  className?: string;
  optional?: boolean;
}) {
  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1">
          <label htmlFor={htmlFor} className="min-w-0 text-[12.5px] font-semibold leading-snug text-ink">
            {label}
            {optional ? <span className="ml-1 font-normal text-muted">(opcional)</span> : null}
          </label>
          {hint ? <HelpTip label={label}>{hint}</HelpTip> : null}
        </span>
        {count ? (
          <span
            className={cn(
              'text-[11px] font-medium tabular-nums',
              count.value > count.max ? 'text-danger' : count.value > count.max * 0.9 ? 'text-[#9a5b09]' : 'text-muted/80',
            )}
            aria-hidden="true"
          >
            {count.value}/{count.max}
          </span>
        ) : null}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium leading-relaxed text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
