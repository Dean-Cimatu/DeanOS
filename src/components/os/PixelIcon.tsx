import { GLYPHS, FILES, TILE } from './pixelIcons'

type Layer = { fill: string; opacity?: number; d: string }

// Tones used by app tiles and file icons
const TONES: Record<string, string> = {
  k: 'var(--color-shadow)',
  w: 'var(--color-text)',
  m: 'var(--color-muted)',
  r: 'var(--color-raised)',
  s: 'var(--color-surface)',
  b: 'var(--color-bg)',
}

// UI icons follow the text colour of whatever they sit in, so a button's
// hover colour reaches its icon too. Dark tones become see-through.
const UI_TONES: Record<string, { fill: string; opacity?: number }> = {
  w: { fill: 'currentColor' },
  m: { fill: 'currentColor', opacity: 0.5 },
}

/**
 * Turn a character grid into one SVG path per colour. Each horizontal run of
 * same-coloured pixels becomes a single rectangle, which keeps the SVG small.
 */
function toLayers(grid: string[], offset: number, tone: (ch: string) => { fill: string; opacity?: number } | undefined): Layer[] {
  const paths = new Map<string, Layer>()
  grid.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      let end = x
      while (end < row.length && row[end] === ch) end++
      const t = tone(ch)
      if (t) {
        const key = t.fill + (t.opacity ?? '')
        const layer = paths.get(key) ?? { ...t, d: '' }
        layer.d += `M${x + offset} ${y + offset}h${end - x}v1h${x - end}z`
        paths.set(key, layer)
      }
      x = end
    }
  })
  return [...paths.values()]
}

const cache = new Map<string, Layer[]>()

function layersFor(name: string, kind: 'app' | 'ui'): Layer[] | null {
  const key = `${kind}:${name}`
  const hit = cache.get(key)
  if (hit) return hit
  let layers: Layer[] | null = null
  if (FILES[name]) {
    layers = toLayers(FILES[name], 0, ch => (TONES[ch] ? { fill: TONES[ch] } : undefined))
  } else if (GLYPHS[name] && kind === 'app') {
    // Stamp the glyph into the tile's 10x10 hole, then draw the whole tile
    const glyph = GLYPHS[name]
    const merged = TILE.map((row, y) =>
      y >= 3 && y < 13
        ? row.slice(0, 3) + [...glyph[y - 3]].map(ch => (ch === '.' ? 'r' : ch)).join('') + row.slice(13)
        : row)
    layers = toLayers(merged, 0, ch => (TONES[ch] ? { fill: TONES[ch] } : undefined))
  } else if (GLYPHS[name]) {
    layers = toLayers(GLYPHS[name], 3, ch => UI_TONES[ch])
  }
  if (layers) cache.set(key, layers)
  return layers
}

/** Largest multiple of 16 that fits, so every pixel lands on whole screen pixels. */
function snap(size: number): number {
  return Math.max(16, Math.floor(size / 16) * 16)
}

function Svg({ layers, size, label }: { layers: Layer[]; size: number; label?: string }) {
  const px = snap(size)
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ display: 'block', flexShrink: 0 }}
    >
      {layers.map(l => <path key={l.fill + (l.opacity ?? '')} d={l.d} style={{ fill: l.fill }} fillOpacity={l.opacity} />)}
    </svg>
  )
}

/**
 * An interface icon (lock, close, weather...). It takes the colour of the
 * surrounding text. Pass `label` only when the icon carries meaning on its own.
 */
export function PixelIcon({ name, size = 16, label }: { name: string; size?: number; label?: string }) {
  const layers = layersFor(name, 'ui')
  if (!layers) return null
  return <Svg layers={layers} size={size} label={label} />
}

/**
 * An app or file icon: a glyph on a raised tile, or a full file drawing.
 * The box is always `size` square; the art inside snaps to whole pixels.
 */
export function AppIcon({ iconId, size = 48 }: { iconId: string; size?: number }) {
  const layers = layersFor(iconId, 'app') ?? layersFor('document', 'app')!
  return (
    <span style={{ width: size, height: size, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Svg layers={layers} size={size} />
    </span>
  )
}
