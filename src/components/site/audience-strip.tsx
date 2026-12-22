export function AudienceStrip({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <section data-audience-strip className="overflow-hidden border-y-2 border-ink bg-ink py-5 text-paper">
      <div className="container-page mb-4">
        <p className="text-center text-[12px] font-extrabold uppercase tracking-[0.2em] text-sun">
          Feito para quem vive do bairro
        </p>
      </div>
      <div className="marquee group relative flex overflow-hidden" aria-label="Negócios que usam o Cartão do Bairro">
        <div className="marquee-track flex shrink-0 items-center gap-8 pr-8">
          {row.map((item, index) => (
            <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-8 font-display text-[24px] font-semibold italic tracking-[-0.02em] text-paper sm:text-[30px]">
              {item}
              <span className="size-2 rotate-45 bg-vermilion" aria-hidden="true" />
            </span>
          ))}
        </div>
        <div className="marquee-track flex shrink-0 items-center gap-8 pr-8" aria-hidden="true">
          {row.map((item, index) => (
            <span key={`dup-${item}-${index}`} className="flex shrink-0 items-center gap-8 font-display text-[24px] font-semibold italic tracking-[-0.02em] text-paper sm:text-[30px]">
              {item}
              <span className="size-2 rotate-45 bg-vermilion" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
