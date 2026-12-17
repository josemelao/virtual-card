import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export interface PageFrameProps extends Omit<HTMLAttributes<HTMLElement>, 'id'> {
  id?: string;
  children: ReactNode;
  style?: CSSProperties;
}

/** Moldura de página 1080×1920 compartilhada por prévia e PDF. */
export function PageFrame({ id, children, className, ...rest }: PageFrameProps) {
  return (
    <section id={id} data-pdf-page className={['pdf-page', className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </section>
  );
}
