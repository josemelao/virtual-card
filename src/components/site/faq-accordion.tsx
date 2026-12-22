'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/** FAQ acessível com animação de altura (grid 0fr→1fr) e chevron rotativo. */
export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const open = openIndex === index;
        const buttonId = `faq-button-${index}`;
        const panelId = `faq-panel-${index}`;
        return (
          <div
            key={item.q}
            data-faq-item
            className={cn(
              'rounded-[22px] border border-line bg-surface px-5 shadow-[0_10px_24px_-22px_rgba(30,27,23,0.4)] transition-shadow duration-200 open:shadow-card sm:px-6',
              open && 'shadow-card',
            )}
          >
            <button
              id={buttonId}
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenIndex(open ? null : index)}
              className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink"
            >
              {item.q}
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-muted transition duration-200 ease-out',
                  open && 'rotate-180 bg-accent-soft text-accent',
                )}
              >
                <ChevronDown className="size-4" />
              </span>
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              inert={!open}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <p className="pb-5 pr-10 text-[14.5px] leading-relaxed text-muted">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
