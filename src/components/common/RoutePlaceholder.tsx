type RoutePlaceholderProps = {
  title: string;
  description: string;
};

export function RoutePlaceholder({ title, description }: RoutePlaceholderProps) {
  return (
    <section className="reveal-up relative overflow-hidden rounded-3xl bg-surface-container-low p-8 shadow-soft">
      <div className="pointer-events-none absolute -left-10 -top-16 h-40 w-40 rounded-full bg-secondary/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -right-10 h-44 w-44 rounded-full bg-primary/10 blur-3xl" />

      <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-secondary">MVP MODULE</p>
      <h1 className="mb-3 text-3xl font-black text-on-surface md:text-4xl">{title}</h1>
      <p className="max-w-2xl text-base leading-relaxed text-on-surface-variant">{description}</p>
    </section>
  );
}
