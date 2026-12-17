import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px] text-ink shadow-[inset_0_1px_0_rgba(30,27,23,0.03)] outline-none transition placeholder:text-muted/65 focus:border-accent focus:ring-3 focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger aria-invalid:focus:ring-danger/15',
        className,
      )}
      {...props}
    />
  );
}
