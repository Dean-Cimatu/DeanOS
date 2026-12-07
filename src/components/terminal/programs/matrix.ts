import type { Program } from '../ProgramCanvas'

// Half-width katakana, digits and a few symbols, like the film's rain
const CHARS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:=*+-<>'
const pick = () => CHARS[Math.floor(Math.random() * CHARS.length)]

/**
 * cmatrix: each column has its own speed and trail length. The head is
 * bright, the trail fades out behind it, and characters flicker.
 */
export const matrix: Program = ({ ctx, width, height, cellW, cellH, font, color }) => {
  const cols = Math.ceil(width / cellW)
  const rows = Math.ceil(height / cellH)
  const bg = color('--color-bg')
  const head = color('--color-text')
  const trail = color('--color-green')

  const grid = Array.from({ length: cols }, () => Array.from({ length: rows }, pick))
  const drops = Array.from({ length: cols }, () => ({
    y: -Math.random() * rows,
    speed: 6 + Math.random() * 14,        // cells per second
    length: 6 + Math.floor(Math.random() * 18),
  }))
  let last = 0

  return (t) => {
    const dt = last ? Math.min(0.1, (t - last) / 1000) : 0
    last = t
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)
    ctx.font = font
    ctx.textBaseline = 'top'

    drops.forEach((d, x) => {
      d.y += d.speed * dt
      if (d.y - d.length > rows) {
        d.y = -Math.random() * rows * 0.5
        d.speed = 6 + Math.random() * 14
        d.length = 6 + Math.floor(Math.random() * 18)
      }
      const top = Math.floor(d.y)
      for (let i = 0; i < d.length; i++) {
        const y = top - i
        if (y < 0 || y >= rows) continue
        if (Math.random() < 0.02) grid[x][y] = pick()
        ctx.globalAlpha = i === 0 ? 1 : Math.max(0.08, 1 - i / d.length)
        ctx.fillStyle = i === 0 ? head : trail
        ctx.fillText(grid[x][y], x * cellW, y * cellH)
      }
    })
    ctx.globalAlpha = 1
  }
}
