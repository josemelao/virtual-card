import Link from 'next/link';
import { brand } from '@/config/brand';
import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9 shrink-0', className)} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="currentColor" />
      <rect x="14" y="18" width="36" height="28" rx="7" fill="#fffdf9" />
      <circle cx="24" cy="29" r="4" fill="#e8663d" />
      <rect x="32" y="26" width="12" height="3" rx="1.5" fill="#1f5b4b" />
      <rect x="32" y="32" width="8" height="3" rx="1.5" fill="#1f5b4b" opacity=".5" />
      <rect x="21" y="38" width="22" height="3" rx="1.5" fill="#1f5b4b" opacity=".35" />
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
      <BrandMark className={tone === 'light' ? 'text-[#fffdf9]' : 'text-accent'} />
      {!compact && (
        <span className={cn('font-display text-[21px] font-semibold leading-none tracking-[-0.02em]', tone === 'light' ? 'text-white' : 'text-ink')}>
          Cartão do <span className={tone === 'light' ? 'text-sun' : 'text-accent'}>Bairro</span>
        </span>
      )}
    </Link>
  );
}
