import type { Program } from '../ProgramCanvas'

// Directions: 0 up, 1 right, 2 down, 3 left
const STEP = [[0, -1], [1, 0], [0, 1], [-1, 0]]

const opposite = (d: number) => (d + 2) % 4

/**
 * pipes.sh: a few pipes grow across the screen one cell at a time, turning
 * at random and wrapping round the edges. When the screen is busy it clears
 * and starts again.
 *
 * Each cell joins the side the pipe came in from to the side it leaves by,
 * like pipes.sh's box-drawing characters (┃ ━ ┏ ┓ ┗ ┛). They're drawn as
 * lines rather than text, because font glyphs leave gaps between cells.
 */
export const pipes: Program = ({ ctx, width, height, cellW, cellH, color }) => {
  const cols = Math.floor(width / cellW)
  const rows = Math.floor(height / cellH)
  // The profile's bright colours, so pipes match Gruvbox or GNOME
  const palette = ['--tile-a', '--tile-b', '--tile-c', '--tile-d', '--tile-e', '--tile-f'].map(color)
  const bg = color('--color-bg')

  const newPipe = () => ({
    x: Math.floor(Math.random() * cols),
    y: Math.floor(Math.random() * rows),
    dir: Math.floor(Math.random() * 4),
    color: palette[Math.floor(Math.random() * palette.length)],
  })
  let pipesNow = [newPipe(), newPipe(), newPipe()]
  let drawn = 0
  let last = 0
  const clear = () => { ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height); drawn = 0 }
  clear()

  return (t) => {
    if (t - last < 22) return   // about 45 steps a second
    last = t
    if (drawn > cols * rows * 0.6) { clear(); pipesNow = [newPipe(), newPipe(), newPipe()] }
    ctx.lineWidth = 3
    ctx.lineCap = 'square'
    ctx.lineJoin = 'miter'

    for (const p of pipesNow) {
      // Mostly straight; now and then turn left or right (never back)
      let dir = p.dir
      if (Math.random() < 0.13) dir = (dir + (Math.random() < 0.5 ? 1 : 3)) % 4
      const cx = p.x * cellW + cellW / 2
      const cy = p.y * cellH + cellH / 2
      const from = opposite(p.dir)
      ctx.fillStyle = bg
      ctx.fillRect(p.x * cellW, p.y * cellH, cellW, cellH)
      ctx.strokeStyle = p.color
      ctx.beginPath()
      ctx.moveTo(cx + STEP[from][0] * cellW / 2, cy + STEP[from][1] * cellH / 2)
      ctx.lineTo(cx, cy)
      ctx.lineTo(cx + STEP[dir][0] * cellW / 2, cy + STEP[dir][1] * cellH / 2)
      ctx.stroke()
      p.dir = dir
      p.x = (p.x + STEP[dir][0] + cols) % cols
      p.y = (p.y + STEP[dir][1] + rows) % rows
      drawn++
      // A pipe that wraps gets a fresh colour, like pipes.sh
      if (p.x === 0 || p.y === 0) { if (Math.random() < 0.3) p.color = palette[Math.floor(Math.random() * palette.length)] }
    }
  }
}
