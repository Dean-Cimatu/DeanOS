/**
 * A Minecraft-style grass block, drawn as 16x16 pixel art: an isometric
 * cube with a grass top and dirt sides, grass dripping over the top edge.
 * The neofetch logo in the terminal is the same block.
 *
 * The pixels are worked out once, then drawn as one path per colour.
 */

type Shade = 'top' | 'grassL' | 'grassR' | 'dirtL' | 'dirtR' | 'speck'

const FILL: Record<Shade, string> = {
  top: 'var(--grass-top)',
  grassL: 'var(--grass-side)',
  grassR: 'var(--grass-shade)',
  dirtL: 'var(--dirt)',
  dirtR: 'var(--dirt-shade)',
  speck: 'var(--dirt-speck)',
}

// A fixed pseudo-random value per pixel, so the dirt and drips look
// scattered but never change between renders
const noise = (x: number, y: number) => ((x * 73 + y * 151 + x * y * 7) % 11) / 11

function pixels(): Record<Shade, string> {
  const paths: Record<Shade, string[]> = { top: [], grassL: [], grassR: [], dirtL: [], dirtR: [], speck: [] }
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const cx = x + 0.5, cy = y + 0.5
      let shade: Shade | null = null
      // Top face: a diamond from (8,0) to (8,8)
      if (Math.abs(cx - 8) / 8 + Math.abs(cy - 4) / 4 <= 1) shade = noise(x, y) > 0.85 ? 'grassL' : 'top'
      else if (x < 8 && cy >= 4 + cx / 2 && cy < 12 + cx / 2) {
        // Left face: lit side. Grass runs 2 to 3 pixels down from the edge
        const depth = cy - (4 + cx / 2)
        shade = depth < 2 + (noise(x, 0) > 0.5 ? 1 : 0) ? 'grassL' : noise(x, y) > 0.82 ? 'speck' : 'dirtL'
      } else if (x >= 8 && cy >= 8 - (cx - 8) / 2 && cy < 16 - (cx - 8) / 2) {
        // Right face: in shadow
        const depth = cy - (8 - (cx - 8) / 2)
        shade = depth < 2 + (noise(x, 1) > 0.5 ? 1 : 0) ? 'grassR' : noise(x, y) > 0.82 ? 'speck' : 'dirtR'
      }
      if (shade) paths[shade].push(`M${x} ${y}h1v1h-1z`)
    }
  }
  return Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, v.join('')])) as Record<Shade, string>
}

const PIXELS = pixels()

export function GrassBlock({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden style={{ display: 'block', flexShrink: 0 }}>
      {(Object.keys(PIXELS) as Shade[]).map(k => <path key={k} d={PIXELS[k]} style={{ fill: FILL[k] }} />)}
    </svg>
  )
}
