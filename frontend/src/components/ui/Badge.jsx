const TONES = {
  forest: 'bg-forest-50 text-forest-800 border-forest-200',
  sage: 'bg-sage-50 text-sage-600 border-sage-100',
  gold: 'bg-gold-50 text-gold-600 border-gold-100',
  cream: 'bg-cream-100 text-charcoal-700 border-cream-200',
  dark: 'bg-forest-800 text-white border-forest-700',
};

export default function Badge({ children, tone = 'forest', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${TONES[tone] || TONES.forest} ${className}`}
    >
      {children}
    </span>
  );
}
