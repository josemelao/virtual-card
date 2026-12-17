import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PanelIntro({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink">{title}</h2>
      <p className="mt-1.5 max-w-[46ch] text-sm leading-relaxed text-muted">{description}</p>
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
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13px] font-semibold text-ink">
          {label}
          {optional ? <span className="ml-1 font-normal text-muted">(opcional)</span> : null}
        </label>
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
      ) : hint ? (
        <p className="text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
