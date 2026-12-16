export default function PageBanner({ eyebrow, title, description, badge }) {
  return (
    <section className="relative overflow-hidden border-b border-cream-200 bg-cream-100/70 py-12 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sage-100/60 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-gold-100/50 blur-2xl"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
            {eyebrow}
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-extrabold text-charcoal-900 sm:text-4xl">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal-500 sm:text-base">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
