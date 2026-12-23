'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Colapso animado por altura medida (Radix Accordion Content + forceMount).
 * Funciona aninhado (categoria > item) sem o “pulo” do grid-template-rows.
 */
export function Collapsible({
  open,
  children,
  className,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      value={open ? 'content' : ''}
      onValueChange={() => undefined}
    >
      <AccordionPrimitive.Item value="content">
        <AccordionPrimitive.Content forceMount className={cn('ui-collapse', className)}>
          <div className="min-h-0" inert={!open} aria-hidden={!open}>
            {children}
          </div>
        </AccordionPrimitive.Content>
      </AccordionPrimitive.Item>
    </AccordionPrimitive.Root>
  );
}
