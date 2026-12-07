import { GLYPHS, FILES } from './pixelIcons'

type Layer = { fill: string; opacity?: number; d: string }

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

// App and file drawings use the fixed icon colours (see tokens.css)
const ICON_TONES: Record<string, string> = {
  k: 'var(--icon-outline)',
  w: 'var(--icon-paper)',
  m: 'var(--icon-detail)',
  b: 'var(--icon-dark)',
}

// Icon ids that share a drawing
const ALIASES: Record<string, string> = { files: 'folder', resume: 'document' }

const cache = new Map<string, Layer[]>()

function layersFor(name: string, kind: 'app' | 'ui'): Layer[] | null {
  const key = `${kind}:${name}`
  const hit = cache.get(key)
  if (hit) return hit
  let layers: Layer[] | null = null
  const drawing = FILES[ALIASES[name] ?? name]
  if (kind === 'app' && drawing) {
    layers = toLayers(drawing, 0, ch => (ICON_TONES[ch] ? { fill: ICON_TONES[ch] } : undefined))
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
 * An app or file icon: a full drawing of the object, like a document page.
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
