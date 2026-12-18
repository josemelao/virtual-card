'use client';

import { AlertCircle, ArrowRight, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { ExportIssue } from '@/features/cards/validate';

export function IssuesDialog({
  open,
  issues,
  onOpenChange,
  onFix,
}: {
  open: boolean;
  issues: ExportIssue[];
  onOpenChange: (open: boolean) => void;
  onFix: (issue: ExportIssue) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-[#fff1d6] text-[#8a5a09]">
          <Wrench className="size-5" aria-hidden="true" />
        </div>
        <DialogTitle className="mt-4">Falta pouco para gerar o PDF</DialogTitle>
        <DialogDescription>
          Encontramos {issues.length === 1 ? 'um ponto para ajustar' : `${issues.length} pontos para ajustar`}. Corrija e toque em “Baixar PDF” de novo. Todo botão ligado precisa estar preenchido — se você não usa um botão, desligue-o na aba Botões.
        </DialogDescription>

        <ul className="mt-5 space-y-2.5">
          {issues.map((issue) => (
            <li
              key={`${issue.section}:${issue.path}`}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-[#b06a09]" aria-hidden="true" />
                {issue.message}
              </span>
              <Button variant="secondary" size="sm" onClick={() => onFix(issue)} className="shrink-0 self-start sm:self-auto">
                Corrigir <ArrowRight aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <DialogClose asChild>
            <Button variant="ghost" size="md">
              Fechar
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
