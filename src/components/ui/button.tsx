import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-bold transition-[transform,background-color,color,border-color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-55 active:translate-x-[2px] active:translate-y-[2px] active:scale-[0.98] active:shadow-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-paper shadow-[2px_2px_0_var(--color-vermilion)] hover:bg-accent-strong',
        secondary: 'border-2 border-ink/85 bg-surface text-ink shadow-[2px_2px_0_var(--color-ink)] hover:bg-paper-strong',
        outline: 'border-2 border-accent/50 bg-transparent text-accent hover:bg-accent-soft',
        ghost: 'text-ink hover:bg-ink/[0.06]',
        danger: 'bg-danger text-white shadow-[2px_2px_0_var(--color-ink)] hover:bg-[#96190f]',
        soft: 'border border-accent/20 bg-accent-soft text-accent-strong hover:bg-[#cfe2da]',
        sun: 'border-2 border-ink bg-sun text-ink shadow-[2px_2px_0_var(--color-ink)] hover:bg-[#e0a52f]',
      },
      size: {
        sm: 'h-9 px-3.5 text-[13px] [&_svg]:size-4',
        md: 'h-11 px-5 text-sm [&_svg]:size-[18px]',
        lg: 'h-13 px-6 text-[15px] [&_svg]:size-5',
        icon: 'size-10 p-0 [&_svg]:size-[18px]',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
