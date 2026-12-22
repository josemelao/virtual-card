import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded-2xl', className)} aria-hidden="true" />;
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Carregando..." className="container-page py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-13 w-48 rounded-full" />
      </div>
      <div className="mt-9 grid grid-cols-1 gap-x-5 gap-y-9 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="aspect-[9/16] w-full rounded-[22px]" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3.5 w-1/2" />
            <div className="flex gap-1.5">
              <Skeleton className="h-9 flex-1 rounded-full" />
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="size-9 rounded-full" />
              <Skeleton className="size-9 rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Carregando seus cartões…</span>
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div role="status" aria-label="Carregando..." className="min-h-dvh bg-paper">
      <div className="flex h-[72px] items-center justify-between border-b border-line/70 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-2.5 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-28 rounded-full" />
          <Skeleton className="h-11 w-32 rounded-full" />
        </div>
      </div>
      <main className="mx-auto grid max-w-[1240px] gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,46%)]">
        <div className="min-w-0 space-y-4">
          <Skeleton className="h-14 w-full rounded-[24px]" />
          <div className="space-y-4 rounded-[28px] border border-line bg-surface p-5">
            <Skeleton className="h-7 w-56" />
            <Skeleton className="h-4 w-full max-w-md" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-24 w-full" />
              ))}
            </div>
          </div>
        </div>
        <div className="hidden lg:block">
          <Skeleton className="h-[calc(100dvh-136px)] min-h-[520px] w-full rounded-[30px]" />
        </div>
      </main>
      <span className="sr-only">Carregando editor…</span>
    </div>
  );
}

export function WizardSkeleton() {
  return (
    <div role="status" aria-label="Carregando..." className="container-page py-8 sm:py-10">
      <Skeleton className="h-4 w-32" />
      <div className="mt-8 space-y-3">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-10 w-full max-w-xl" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-[22px]" />
        ))}
      </div>
      <span className="sr-only">Carregando galeria de modelos…</span>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div role="status" aria-label="Carregando..." className="container-page max-w-3xl py-8 sm:py-10">
      <div className="space-y-3">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="mt-8 space-y-4 rounded-[28px] border border-line bg-surface p-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
      <span className="sr-only">Carregando sua conta…</span>
    </div>
  );
}
