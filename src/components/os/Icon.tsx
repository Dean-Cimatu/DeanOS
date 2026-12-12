import { useId, type ReactNode } from 'react'
import { useProfile } from '../../hooks/useProfile'
import { NERD_GLYPHS } from './nerdGlyphs'

/**
 * DeanOS icons, all vector.
 *
 * - <Icon>: small interface icons (arrows, lock, close, weather). Rounded
 *   line drawings in the surrounding text colour, so hover colours apply.
 * - <AppIcon>: app and file icons in GNOME's style. A rounded tile lit from
 *   the top, a darker lip underneath for thickness, a soft shadow, and the
 *   symbol in white (or dark on pale tiles).
 *
 * Every symbol is drawn on a 24x24 grid with round line ends.
 *
 * Dean's profile swaps all of these for Nerd Font glyphs (nerdGlyphs.ts),
 * the icon font real riced setups use. Guest keeps the drawings.
 */

/** An 8-tooth gear outline around (12, 12), for the Settings symbol. */
function gear(): string {
  const pts: string[] = []
  const teeth = 8
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2 - Math.PI / 2
    const r = i % 4 < 2 ? 9 : 6.6
    pts.push(`${(12 + r * Math.cos(a)).toFixed(2)} ${(12 + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

const cloudTop = 'M7 14h10a4 4 0 0 0 .5-8A6 6 0 0 0 6.1 7.5 3.5 3.5 0 0 0 7 14z'

const SYMBOLS: Record<string, ReactNode> = {
  // ── Interface ──
  close: <path d="M6 6l12 12M18 6L6 18" />,
  minimise: <path d="M6 17h12" />,
  maximise: <rect x="5" y="5" width="14" height="14" rx="2" />,
  back: <path d="M15 18l-6-6 6-6" />,
  forward: <path d="M9 18l6-6-6-6" />,
  up: <path d="M18 15l-6-6-6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>,
  home: <path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6" />,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  power: <path d="M12 3v9M18.4 6.6a8 8 0 1 1-12.8 0" />,
  refresh: <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5" />,
  logout: <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 16l4-4-4-4M20 12H10" />,
  pencil: <path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />,
  droplet: <path d="M12 3c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11z" />,
  wind: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8" />,
  grid: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></>,
  check: <path d="M5 12l5 5 9-10" />,
  pin: <><path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  play: <path d="M8 5v14l11-7z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  bell: <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" />,
  wifi: <path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01" />,
  volume: <path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />,
  mute: <path d="M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  external: <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />,

  // ── Weather ──
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  cloud: <path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.5 3.5 0 0 0 7 18z" />,
  weather: <><path d="M8 2v1M2 8h1M3.8 3.8l.7.7M12.2 3.8l-.7.7M5.6 10.4A3 3 0 1 1 10.4 6" /><path d="M9 20h8a4 4 0 0 0 .3-8A5.5 5.5 0 0 0 7 14a3 3 0 0 0 2 6z" /></>,
  fog: <path d="M4 9h16M4 13h16M7 17h10" />,
  rain: <><path d={cloudTop} /><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3" /></>,
  snow: <><path d={cloudTop} /><path d="M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01" /></>,
  storm: <><path d={cloudTop} /><path d="M13 15l-3 3.5h4L11 22" /></>,
  thermometer: <path d="M14 14.5V5a2 2 0 0 0-4 0v9.5a4 4 0 1 0 4 0z" />,

  // ── Apps and files ──
  browser: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
  terminal: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M7 9l3 3-3 3M12.5 15h4.5" /></>,
  folder: <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2.5h7.5A2.5 2.5 0 0 1 21 10v7.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />,
  settings: <><path d={gear()} /><circle cx="12" cy="12" r="3" /></>,
  music: <><path d="M9 18V6l11-2v12" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></>,
  photos: <><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-9 9" /></>,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" /></>,
  games: <><path d="M7 8h10a5 5 0 0 1 5 5v1a3 3 0 0 1-5.4 1.8L15 14H9l-1.6 1.8A3 3 0 0 1 2 14v-1a5 5 0 0 1 5-5z" /><path d="M7.5 10.5v3M6 12h3M16 11h.01M18 13h.01" /></>,
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  document: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  about: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  projects: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></>,
  picoracer: <><path d="M3 16v-3l2.5-5h13l2.5 5v3z" /><path d="M6 12h12" /><circle cx="7.5" cy="17" r="2" /><circle cx="16.5" cy="17" r="2" /></>,
  roguesurvivor: <path d="M20 4l-10.5 10.5M20 4h-4M20 4v4M6.5 11.5l6 6M8.5 15.5L4 20" />,
  linkedin: <path d="M6 10v8M6 6.5h.01M10 18v-8M10 13.5a3.5 3.5 0 0 1 7 0V18" />,
  github: <><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="8" r="2" /><path d="M6 8v8M18 10a6 6 0 0 1-6 6H8" /></>,
}

// Names that share a symbol
const ALIASES: Record<string, string> = { files: 'folder', resume: 'document', help: 'info' }
const symbol = (name: string) => SYMBOLS[ALIASES[name] ?? name]

/**
 * A small interface icon in the surrounding text colour. Pass `label` only
 * when the icon carries meaning on its own.
 */
export function Icon({ name, size = 16, label }: { name: string; size?: number; label?: string }) {
  const riced = useProfile() === 'dean'
  const glyph = NERD_GLYPHS[name]
  if (riced && glyph) return <NerdGlyph codepoint={glyph} size={size} label={label} />
  const s = symbol(name)
  if (!s) return null
  const filled = name === 'play'
  return (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {s}
    </svg>
  )
}

// Each app's tile colour (a light and a base step of one hue) and its ink
type Hue = 'blue' | 'sky' | 'green' | 'yellow' | 'orange' | 'red' | 'purple' | 'brown' | 'paper' | 'slate'
const APP_HUE: Record<string, Hue> = {
  browser: 'blue', terminal: 'slate', files: 'sky', folder: 'sky', settings: 'slate',
  music: 'orange', photos: 'purple', calculator: 'green', weather: 'sky', games: 'purple',
  picoracer: 'red', roguesurvivor: 'brown', code: 'yellow', document: 'paper', resume: 'paper',
  about: 'red', projects: 'brown', mail: 'blue', linkedin: 'blue', github: 'slate', info: 'blue', help: 'blue',
}
// Pale tiles get dark ink so the symbol stays readable
const DARK_INK = new Set<Hue>(['paper', 'yellow'])

/**
 * An app or file icon: a rounded tile with depth. The box is always `size`
 * square; being vector, it's sharp at any size.
 */
export function AppIcon({ iconId, size = 48 }: { iconId: string; size?: number }) {
  const id = useId().replace(/:/g, '')
  // Dean's apps have no tiles, just the coloured glyph
  const riced = useProfile() === 'dean'
  if (riced) return <GlyphIcon iconId={iconId} size={Math.round(size * 0.75)} />
  const hue = APP_HUE[iconId] ?? 'paper'
  const s = symbol(iconId) ?? symbol('document')
  const light = `var(--icon-${hue}-light)`
  const base = `var(--icon-${hue})`
  const ink = DARK_INK.has(hue) ? 'var(--icon-ink-dark)' : 'var(--icon-ink-light)'
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden style={{ display: 'block', flexShrink: 0 }}>
      <defs>
        <linearGradient id={`face${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: light }} />
          <stop offset="1" style={{ stopColor: base }} />
        </linearGradient>
        <filter id={`drop${id}`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" floodOpacity="0.35" />
        </filter>
        <filter id={`ink${id}`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="0.8" stdDeviation="0.5" floodOpacity="0.3" />
        </filter>
      </defs>
      {/* The lip: the tile's darker underside, seen because it's lit from above */}
      <rect x="4" y="6" width="40" height="38" rx="10" style={{ fill: base }} filter={`url(#drop${id})`} />
      <rect x="4" y="6" width="40" height="38" rx="10" style={{ fill: 'var(--icon-slate)' }} opacity="0.25" />
      {/* The face, lit from the top */}
      <rect x="4" y="3" width="40" height="38" rx="10" style={{ fill: `url(#face${id})` }} />
      {/* A thin highlight along the top edge */}
      <rect x="4.75" y="3.75" width="38.5" height="36.5" rx="9.25" fill="none" style={{ stroke: 'var(--icon-ink-light)' }} strokeOpacity="0.35" strokeWidth="1" />
      <g
        transform="translate(12 10) scale(1)"
        fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"
        style={{ stroke: ink }} filter={`url(#ink${id})`}
      >
        {s}
      </g>
    </svg>
  )
}

/**
 * One Nerd Font glyph, `size` pixels square, in the surrounding text colour.
 * Pass `label` only when the icon carries meaning on its own.
 */
export function NerdGlyph({ codepoint, size = 16, label }: { codepoint: number; size?: number; label?: string }) {
  return (
    <span
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        width: size, height: size, fontFamily: 'var(--font-glyph)', fontSize: size, lineHeight: 1,
        fontStyle: 'normal', fontWeight: 400,
      }}
    >
      {String.fromCodePoint(codepoint)}
    </span>
  )
}

/**
 * The riced take on an app or file icon: the app's Nerd Font glyph, no
 * tile, in the profile's --glyph-* colour for that app's hue.
 */
export function GlyphIcon({ iconId, size = 28, color }: { iconId: string; size?: number; color?: string }) {
  const hue = APP_HUE[iconId] ?? 'paper'
  return (
    <span aria-hidden style={{ display: 'flex', color: color ?? `var(--glyph-${hue})` }}>
      <NerdGlyph codepoint={NERD_GLYPHS[iconId] ?? NERD_GLYPHS.document} size={size} />
    </span>
  )
}
