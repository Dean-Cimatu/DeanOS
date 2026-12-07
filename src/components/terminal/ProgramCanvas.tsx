import { useEffect, useRef } from 'react'
import { resolveToken } from '../../styles/color'

/** What a full-screen terminal program gets to draw with. */
export interface ProgramContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  /** Size of one character cell in the monospace font */
  cellW: number
  cellH: number
  font: string
  /** Read a colour token (canvas can't use var(), so programs ask here) */
  color: (token: string) => string
}

/**
 * A program draws until it's stopped. `start` sets things up and returns a
 * function that draws one frame; the canvas calls it every animation frame.
 */
export type Program = (p: ProgramContext) => (time: number) => void

/**
 * Runs a program over the whole terminal, like cmatrix or pipes.sh: any
 * key or a click stops it and hands the prompt back.
 */
export function ProgramCanvas({ program, onExit }: { program: Program; onExit: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    // Draw at the screen's real pixel density so text stays sharp
    const dpr = window.devicePixelRatio || 1
    const width = canvas.offsetWidth
    const height = canvas.offsetHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)

    const font = `14px ${resolveToken('--font-mono')}`
    ctx.font = font
    const cellW = Math.ceil(ctx.measureText('M').width)
    const cellH = 17
    ctx.fillStyle = resolveToken('--color-bg')
    ctx.fillRect(0, 0, width, height)

    const frame = program({ ctx, width, height, cellW, cellH, font, color: resolveToken })
    let id = requestAnimationFrame(function loop(t) { frame(t); id = requestAnimationFrame(loop) })

    // Any key stops the program. Capture phase, so the prompt never sees it.
    const stop = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); onExit() }
    window.addEventListener('keydown', stop, true)
    return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', stop, true) }
  }, [program, onExit])

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Terminal animation. Press any key to stop."
      onClick={onExit}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 10, cursor: 'pointer' }}
    />
  )
}
