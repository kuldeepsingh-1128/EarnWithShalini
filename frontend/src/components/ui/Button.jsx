import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  gold: 'bg-gold-500 text-white hover:bg-gold-600 shadow-sm hover:shadow-md',
  forest: 'bg-forest-800 text-white hover:bg-forest-900 shadow-sm hover:shadow-md',
  sage: 'bg-sage-500 text-white hover:bg-sage-600 shadow-sm',
  outline:
    'border border-cream-300 bg-white text-charcoal-900 hover:border-forest-700 hover:text-forest-800',
  'outline-light':
    'border border-white/30 bg-white/10 text-white hover:bg-white/20',
  ghost: 'text-charcoal-700 hover:bg-cream-100 hover:text-charcoal-900',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm sm:text-base',
};

export default function Button({
  children,
  variant = 'gold',
  size = 'md',
  to,
  href,
  external = false,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
  const classes = `${base} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.gold} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className={classes}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={classes} {...props}>
      {children}
    </button>
  );
}
