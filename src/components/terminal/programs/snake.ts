import type { Program } from '../ProgramCanvas'
import { safeStorage } from '../../../lib/storage'

type Pt = { x: number; y: number }

const DIRS: Record<string, Pt> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
}

// Arrow keys, WASD, and hjkl for people who live in vim
const KEYS: Record<string, keyof typeof DIRS> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
  k: 'up', j: 'down', h: 'left', l: 'right',
}

const BEST = 'deanos-snake-best'
const TILE = 16

/**
 * Snake, installed with `sudo pacman -S snake`. Eat to grow; hitting a wall
 * or yourself ends the game. It speeds up as the snake grows. The best
 * score is kept between visits.
 */
export const snake: Program = ({ ctx, width, height, cellH, font, color }) => {
  const top = cellH * 2                 // room for the status line
  const cols = Math.floor((width - 16) / TILE)
  const rows = Math.floor((height - top - 12) / TILE)
  const ox = Math.floor((width - cols * TILE) / 2)
  const oy = top

  const c = {
    bg: color('--color-bg'), wall: color('--color-raised'), text: color('--color-text'), muted: color('--color-muted'),
    // A grass snake: the grass block's greens, the same on both profiles
    body: color('--grass-side'), head: color('--grass-top'), food: color('--term-red'),
  }

  let best = Number(safeStorage.getItem(BEST)) || 0
  let body: Pt[], dir: Pt, queue: Pt[], food: Pt, score: number
  let state: 'ready' | 'playing' | 'paused' | 'over'
  let last = 0

  const placeFood = () => {
    do food = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) }
    while (body.some(p => p.x === food.x && p.y === food.y))
  }
  const reset = () => {
    const y = Math.floor(rows / 2), x = Math.floor(cols / 3)
    body = [{ x, y }, { x: x - 1, y }, { x: x - 2, y }]
    dir = DIRS.right; queue = []; score = 0; state = 'ready'
    placeFood()
  }
  reset()

  const step = () => {
    // One queued turn per step, so two quick presses can't reverse the snake
    const turn = queue.shift()
    if (turn && !(turn.x === -dir.x && turn.y === -dir.y)) dir = turn
    const head = { x: body[0].x + dir.x, y: body[0].y + dir.y }
    const eats = head.x === food.x && head.y === food.y
    const hits = head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows ||
      body.slice(0, eats ? body.length : -1).some(p => p.x === head.x && p.y === head.y)
    if (hits) {
      state = 'over'
      if (score > best) { best = score; safeStorage.setItem(BEST, String(best)) }
      return
    }
    body.unshift(head)
    if (eats) { score++; placeFood() } else body.pop()
  }

  const text = (s: string, x: number, y: number, fill: string, align: CanvasTextAlign = 'left') => {
    ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = fill
    ctx.fillText(s, x, y)
  }
  const tile = (p: Pt, fill: string, inset = 1) => {
    ctx.fillStyle = fill
    ctx.fillRect(ox + p.x * TILE + inset, oy + p.y * TILE + inset, TILE - inset * 2, TILE - inset * 2)
  }

  const draw = () => {
    ctx.fillStyle = c.bg; ctx.fillRect(0, 0, width, height)
    text(`snake  score ${score}  best ${best}`, ox, cellH, c.text)
    text(state === 'paused' ? 'paused, p to resume' : 'p pause  q quit', ox + cols * TILE, cellH, c.muted, 'right')
    ctx.strokeStyle = c.wall; ctx.lineWidth = 2
    ctx.strokeRect(ox - 2, oy - 2, cols * TILE + 4, rows * TILE + 4)
    tile(food, c.food, 3)
    body.forEach((p, i) => tile(p, i === 0 ? c.head : c.body))
    const mid = oy + (rows * TILE) / 2
    if (state === 'ready') text('arrow keys or hjkl to start', ox + (cols * TILE) / 2, mid - TILE * 2, c.text, 'center')
    if (state === 'over') {
      ctx.fillStyle = c.bg; ctx.fillRect(ox + (cols * TILE) / 2 - 150, mid - 36, 300, 72)
      text('game over', ox + (cols * TILE) / 2, mid - 12, c.text, 'center')
      text('r to play again, q to quit', ox + (cols * TILE) / 2, mid + 12, c.muted, 'center')
    }
  }

  return {
    frame: (t) => {
      // Starts at 8 steps a second and speeds up to about 16
      const interval = Math.max(60, 125 - score * 3)
      if (state === 'playing' && t - last >= interval) { last = t; step() }
      draw()
    },
    key: (e) => {
      if (e.key === 'q' || e.key === 'Escape') return false
      if (state === 'over') { if (e.key === 'r') reset(); return true }
      if (e.key === 'p' || e.key === ' ') {
        if (state === 'playing') state = 'paused'
        else if (state === 'paused') state = 'playing'
        return true
      }
      const d = KEYS[e.key]
      if (d && state !== 'paused') {
        if (queue.length < 3) queue.push(DIRS[d])
        if (state === 'ready') state = 'playing'
      }
      return true
    },
  }
}
