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

/** A program that reads keys, like a game. `key` returns false to quit. */
export interface Interactive {
  frame: (time: number) => void
  key: (e: KeyboardEvent) => boolean
}

/**
 * A program draws until it's stopped. Calling it sets things up and returns
 * a function that draws one frame (the canvas calls it every animation
 * frame), or, for programs that read keys, a frame function and a key
 * handler. Plain programs stop on any key; interactive ones decide.
 */
export type Program = (p: ProgramContext) => ((time: number) => void) | Interactive

/**
 * Runs a program over the whole terminal, like cmatrix or pipes.sh: any
 * key or a click stops it and hands the prompt back. Games pass
 * `interactive`, so clicks don't end them, and a label saying how to play.
 */
export function ProgramCanvas({ program, onExit, interactive = false, label = 'Terminal animation. Press any key to stop.' }: {
  program: Program; onExit: () => void; interactive?: boolean; label?: string
}) {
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

    const made = program({ ctx, width, height, cellW, cellH, font, color: resolveToken })
    const frame = typeof made === 'function' ? made : made.frame
    let id = requestAnimationFrame(function loop(t) { frame(t); id = requestAnimationFrame(loop) })

    // Keys go to the program, not the prompt or the desktop shortcuts
    // (capture phase, so nothing else sees them). Plain programs stop on
    // any key; interactive ones stop when their handler says so.
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault(); e.stopPropagation()
      if (typeof made === 'function' || !made.key(e)) onExit()
    }
    window.addEventListener('keydown', onKey, true)
    return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', onKey, true) }
  }, [program, onExit])

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      // Plain programs also stop on a click; games ignore clicks
      onClick={() => { if (!interactive) onExit() }}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 10, cursor: interactive ? 'default' : 'pointer' }}
    />
  )
}
