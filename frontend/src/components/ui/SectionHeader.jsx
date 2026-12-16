export default function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  rightSlot = null,
}) {
  const centered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-4 ${
        centered
          ? 'items-center text-center'
          : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className={centered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
            {eyebrow}
          </p>
        )}
        <h2 className="mt-2 font-display text-2xl font-bold text-charcoal-900 sm:text-3xl lg:text-[2.15rem] lg:leading-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-charcoal-500 sm:text-base">
            {description}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </div>
  );
}
