import { PrintDivider } from '@/components/site/print-divider';

export function StepsBand({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <section id="como-funciona" className="scroll-mt-24 py-16 sm:py-20">
      <div className="container-page">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
          <div>
            <p className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-vermilion">Do zero ao PDF</p>
            <h2 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[48px]">
              Do zero ao PDF em três passos.
            </h2>
          </div>
          <p className="max-w-[52ch] text-[16px] leading-relaxed text-muted lg:pb-1">
            Os modelos já foram desenhados por gente que entende de tipografia, cor e hierarquia. O seu trabalho é escolher um com a sua cara e preencher os campos.
          </p>
        </div>

        <PrintDivider className="mt-10" />

        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li key={step.title} className="relative border-l-2 border-ink pl-5 sm:pl-7">
              <span
                className="block font-display text-[54px] font-semibold leading-none tracking-[-0.05em] text-vermilion"
                aria-hidden="true"
              >
                0{index + 1}
              </span>
              <h3 className="mt-4 font-display text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 max-w-[36ch] text-[15px] leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
