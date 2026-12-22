import { cn } from '@/lib/utils';

/** Divisor de gráfica: linha dupla com marca de corte central. */
export function PrintDivider({ className, tone = 'ink' }: { className?: string; tone?: 'ink' | 'paper' }) {
  const color = tone === 'paper' ? 'border-paper/35' : 'border-ink/25';
  return (
    <div className={cn('flex items-center gap-3', className)} aria-hidden="true">
      <span className={cn('h-px flex-1 border-t', color)} />
      <span className={cn('size-1.5 rotate-45 border', tone === 'paper' ? 'border-paper/50' : 'border-ink/40')} />
      <span className={cn('h-px flex-1 border-t', color)} />
    </div>
  );
}
