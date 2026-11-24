/** Topo da home: o dia por extenso como título e a saudação embaixo. */
export function Greeting({
  greeting,
  firstName,
  dateLabel,
}: {
  greeting: string;
  firstName: string;
  dateLabel: string;
  /** A identidade do estúdio agora fica na moldura (topo do celular, menu no PC). */
  studioName?: string;
  logoUrl?: string | null;
}) {
  return (
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] font-bold leading-[1.12] tracking-[-0.035em] text-ink text-balance lg:text-[34px]">
          {dateLabel}
        </h1>
        <p className="mt-1.5 text-[14px] text-ink-soft">
          {greeting}, {firstName}
        </p>
      </div>
    </header>
  );
}
