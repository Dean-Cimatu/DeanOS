/**
 * Colour helpers for inline styles. Every value here points back at a token
 * in tokens.css, so changing a token changes every use.
 */

export type ColorToken =
  | 'bg' | 'surface' | 'raised' | 'text' | 'muted'
  | 'red' | 'yellow' | 'green' | 'blue' | 'shadow'

/** `var(--color-<name>)`, for when a token is chosen at runtime. */
export function token(name: ColorToken): string {
  return `var(--color-${name})`
}

/**
 * A see-through version of any CSS colour, including a var(). Hex alpha
 * suffixes like `${color}22` only work on literal hex, so we mix with
 * transparent instead.
 */
export function alpha(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}

/**
 * Resolve a token to its real value. Canvas and other non-CSS APIs cannot
 * read var(), so they ask the document for the computed value.
 */
export function resolveToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/**
 * The colour that carries a notification's meaning. Info stays neutral so the
 * four status colours keep their single jobs.
 */
export function statusColor(type: string): string {
  if (type === 'success') return 'var(--color-green)'
  if (type === 'warning') return 'var(--color-yellow)'
  if (type === 'error') return 'var(--color-red)'
  return 'var(--color-muted)'
}
