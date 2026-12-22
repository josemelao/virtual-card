import Link from 'next/link';
import { brand } from '@/config/brand';
import { cn } from '@/lib/utils';

/**
 * Marca-carimbo da identidade “gráfica de bairro”: selo quadrado com contorno
 * de tinta, cartão interno em papel e carimbo circular vermelhão com estrela.
 */
export function BrandMark({
  className,
  tone = 'dark',
}: {
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const sealFill = tone === 'light' ? '#FFFDF7' : '#1F5B4B';
  const cardFill = tone === 'light' ? '#F3EBDD' : '#FFFDF7';
  const outline = tone === 'light' ? '#1B1713' : '#1B1713';
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9 shrink-0', className)} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="14" fill={sealFill} stroke={outline} strokeWidth="3" />
      <rect x="13" y="21" width="35" height="25" rx="4" fill={cardFill} stroke={outline} strokeWidth="2.5" />
      <rect x="18" y="26" width="13" height="3" rx="1.5" fill="#1F5B4B" />
      <rect x="18" y="32" width="20" height="3" rx="1.5" fill="#1B1713" opacity=".55" />
      <rect x="18" y="38" width="9" height="3" rx="1.5" fill="#1B1713" opacity=".35" />
      <circle cx="47" cy="17" r="11" fill="#AD3414" stroke={tone === 'light' ? '#FFFDF7' : '#1B1713'} strokeWidth="2" />
      <path d="M47 11.4l1.55 4.05 4.05 1.55-4.05 1.55L47 22.6l-1.55-4.05L41.4 17l4.05-1.55z" fill="#FFFDF7" />
    </svg>
  );
}

export function Logo({
  href = '/',
  className,
  tone = 'dark',
  compact = false,
}: {
  href?: string;
  className?: string;
  tone?: 'dark' | 'light';
  compact?: boolean;
}) {
  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 rounded-xl', className)} aria-label={`${brand.name} — página inicial`}>
      <BrandMark tone={tone} />
      {!compact && (
        <span className={cn('font-display text-[21px] font-semibold leading-none tracking-[-0.025em]', tone === 'light' ? 'text-white' : 'text-ink')}>
          Cartão do <span className={tone === 'light' ? 'text-sun' : 'text-vermilion'}>Bairro</span>
        </span>
      )}
    </Link>
  );
}
