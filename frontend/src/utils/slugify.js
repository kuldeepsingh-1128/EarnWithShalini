export function slugifyText(input = '') {
  return (
    input
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'item'
  );
}

export function makeUniqueSlug(baseText) {
  const base = slugifyText(baseText);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}
