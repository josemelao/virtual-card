import { cn } from '@/lib/utils';

/**
 * Selo/carimbo da identidade “gráfica de bairro”: borda dupla, leve rotação e
 * tipografia em caixa alta espaçada. Decorativo por padrão; `label` define o texto.
 */
export function Stamp({
  label = 'Feito no bairro',
  tone = 'ink',
  className,
}: {
  label?: string;
  tone?: 'ink' | 'vermilion' | 'paper' | 'sun';
  className?: string;
}) {
  const toneClass = {
    ink: 'border-ink text-ink',
    vermilion: 'border-vermilion text-vermilion',
    paper: 'border-paper/80 text-paper',
    sun: 'border-sun text-sun',
  }[tone];

  return (
    <span
      data-stamp
      className={cn(
        'inline-flex -rotate-2 items-center justify-center rounded-full border-2 border-double px-3.5 py-1.5 text-center text-[10.5px] font-extrabold uppercase leading-none tracking-[0.16em]',
        toneClass,
        className,
      )}
    >
      {label}
    </span>
  );
}
