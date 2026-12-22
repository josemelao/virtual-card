import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[transform,background-color,color,border-color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-55 active:translate-y-px active:scale-[0.98] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-white shadow-[0_8px_18px_-10px_rgba(31,91,75,0.9)] hover:bg-accent-strong',
        secondary: 'border border-line bg-surface text-ink hover:border-ink/25 hover:bg-white',
        outline: 'border border-accent/30 bg-transparent text-accent hover:bg-accent-soft',
        ghost: 'text-ink hover:bg-ink/[0.06]',
        danger: 'bg-danger text-white hover:bg-[#96190f]',
        soft: 'bg-accent-soft text-accent-strong hover:bg-[#cfe2da]',
        sun: 'bg-sun text-ink hover:bg-[#e8aa36]',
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
