import { useWindowStore, onScreen } from "../store/windowStore"
import type { WindowState } from "../store/windowStore"
import { useRef, useEffect, useState, lazy, Suspense } from 'react'
import ResizeHandle from './ResizeHandle'
import type { ResizeDirection } from './ResizeHandle'
import { appForWindow } from '../data/appRegistry'
import { GlyphIcon, Icon } from './os/Icon'
import { motion, useReducedMotion, type TargetAndTransition } from 'framer-motion'
import { getWorkArea } from '../lib/workArea'
import { useProfile } from '../hooks/useProfile'

interface WindowProps {
  id: string
  windowData: WindowState
}

// Apps load the first time one of their windows opens, which keeps the
// first download small
const Terminal = lazy(() => import('./Terminal'))
const BrowserApp = lazy(() => import('./apps/BrowserApp'))
const Settings = lazy(() => import('./apps/Settings'))
const FileManager = lazy(() => import('./apps/FileManager'))
const FileViewer = lazy(() => import('./apps/FileViewer'))
const MusicPlayer = lazy(() => import('./apps/MusicPlayer'))
const PhotoViewer = lazy(() => import('./apps/PhotoViewer'))
const CodeRunner = lazy(() => import('./apps/CodeRunner'))
const Calculator = lazy(() => import('./apps/Calculator'))
const GameLibrary = lazy(() => import('./apps/GameLibrary'))
const PicoRacer = lazy(() => import('./apps/PicoRacer'))
const RogueSurvivor = lazy(() => import('./apps/RogueSurvivor'))
const HelpApp = lazy(() => import('./apps/HelpApp'))
const WeatherApp = lazy(() => import('./apps/WeatherApp'))

const MIN_W = 320
const MIN_H = 240

/** Where a snapped window would land, for the drag preview (screen coordinates). */
function previewRect(target: 'left' | 'right' | 'max') {
  const { left, top, width, height, gap } = getWorkArea()
  const half = Math.floor((width - gap * 3) / 2)
  if (target === 'max') return { left: left + gap, top: top + gap, width: width - gap * 2, height: height - gap * 2 }
  return {
    left: left + (target === 'left' ? gap : gap * 2 + half), top: top + gap,
    width: target === 'left' ? half : width - gap * 3 - half, height: height - gap * 2,
  }
}

const DIRECTIONS: ResizeDirection[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']

type SnapTarget = 'left' | 'right' | 'max' | null

export default function Window({ id, windowData }: WindowProps) {
  const { closeWindow, focusWindow, moveWindow, minimiseWindow, maximiseWindow, updateWindowSize, snapWindow, restoreWindow, rememberWindow } = useWindowStore()

  // The focused window is the one on top. It gets the blue edge.
  const isActive = useWindowStore(s =>
    windowData.zIndex === Math.max(...Object.values(s.windows).filter(w => onScreen(w, s.activeWorkspace)).map(w => w.zIndex)))
  // On another workspace: kept mounted (so music keeps playing and the
  // terminal keeps its history) but taken out of view and the Tab order
  const elsewhere = useWindowStore(s => windowData.workspace !== s.activeWorkspace)
  const app = appForWindow(id)
  const profile = useProfile()
  const reduceMotion = useReducedMotion()

  /**
   * The "sucked into the taskbar" path. CSS can't bend a window like a real
   * genie effect, so three things run together: a clip-path funnel whose
   * narrow end points at the taskbar button, a squash that shrinks width
   * faster than height, and a drop into the button. Restoring plays it
   * backwards, so the window pours back out.
   */
  const genie = (minimising: boolean): TargetAndTransition => {
    const { x, y, width: w, height: h } = windowData
    // This window's entry in the bar, or its app's icon in the dock
    const btn = (document.querySelector(`[data-window-id="${CSS.escape(id)}"]`)
      ?? document.querySelector(`[data-app-id="${CSS.escape(appForWindow(id)?.id ?? '')}"]`))?.getBoundingClientRect()
    const target = btn ?? { left: x + w / 2, width: 0, top: window.innerHeight }
    const bx = target.left + target.width / 2
    // Where along the bottom edge the funnel narrows to (as a percentage)
    const tip = Math.min(92, Math.max(8, ((bx - x) / w) * 100))
    const dx = bx - (x + w / 2)
    const dy = target.top - (y + h)

    const path = {
      clipPath: [
        'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
        `polygon(0% 0%, 100% 0%, ${tip + 14}% 100%, ${tip - 14}% 100%)`,
        `polygon(${tip - 8}% 45%, ${tip + 8}% 45%, ${tip + 2}% 100%, ${tip - 2}% 100%)`,
      ],
      x: [0, dx * 0.2, dx],
      y: [0, dy * 0.3, dy],
      scaleX: [1, 0.85, 0.05],
      scaleY: [1, 0.9, 0.06],
      opacity: [1, 1, 0],
    }
    const flip = <T,>(a: T[]) => (minimising ? a : [...a].reverse())
    return {
      visibility: 'visible',
      clipPath: flip(path.clipPath), x: flip(path.x), y: flip(path.y),
      scaleX: flip(path.scaleX), scaleY: flip(path.scaleY), opacity: flip(path.opacity),
      // Hidden once tucked away; unclipped once back, so shadows show again
      transitionEnd: minimising ? { visibility: 'hidden' } : { clipPath: 'none', visibility: 'visible' },
    }
  }

  // Work the animation out once, when minimised actually changes. Doing it
  // on every render would replay it while the window is being dragged.
  const settled = (min: boolean): TargetAndTransition => (min
    ? { opacity: 0, visibility: 'hidden' }
    : { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, clipPath: 'none', visibility: 'visible' })
  const [anim, setAnim] = useState(() => settled(windowData.minimised))
  const [prevMinimised, setPrevMinimised] = useState(windowData.minimised)
  if (windowData.minimised !== prevMinimised) {
    setPrevMinimised(windowData.minimised)
    setAnim(genie(windowData.minimised))
  }
  const iconId = app?.iconId ?? id.split('-')[0]

  const isDragging = useRef(false)
  const dragStart = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0 })
  // Where the window will land if dropped now: a screen half, or maximised
  const [snapPreview, setSnapPreview] = useState<SnapTarget>(null)
  const snapTarget = useRef<SnapTarget>(null)

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return
    isDragging.current = true
    let winX = windowData.x
    const winY = windowData.y
    // Dragging a maximised or snapped window first returns it to its normal
    // size, keeping the same spot of the title bar under the cursor
    if (windowData.maximised || windowData.snapped) {
      const ratio = (e.clientX - windowData.x) / windowData.width
      winX = Math.round(e.clientX - ratio * windowData.preMaxWidth)
      restoreWindow(id)
      moveWindow(id, winX, winY)
    }
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, winX, winY }
  }

  useEffect(() => {
    const onMove = (e: globalThis.MouseEvent) => {
      if (!isDragging.current) return
      moveWindow(id, dragStart.current.winX + (e.clientX - dragStart.current.mouseX), Math.max(0, dragStart.current.winY + (e.clientY - dragStart.current.mouseY)))
      // Edges of the work area (under the top bar, above the dock)
      const a = getWorkArea()
      const target: SnapTarget = e.clientY <= a.top + 4 ? 'max'
        : e.clientX <= a.left + 4 ? 'left'
        : e.clientX >= a.left + a.width - 5 ? 'right'
        : null
      if (target !== snapTarget.current) { snapTarget.current = target; setSnapPreview(target) }
    }
    const onUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      const target = snapTarget.current
      snapTarget.current = null
      setSnapPreview(null)
      if (target === 'max') maximiseWindow(id)
      else if (target) snapWindow(id, target)
      else rememberWindow(id)
    }
    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    return () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp) }
  }, [])

  const handleResizeStart = (e: React.MouseEvent, direction: ResizeDirection) => {
    e.preventDefault()
    e.stopPropagation()

    const startX = e.clientX
    const startY = e.clientY
    const startW = windowData.width
    const startH = windowData.height
    const startLeft = windowData.x
    const startTop = windowData.y

    const maxW = window.innerWidth - 40
    const maxH = window.innerHeight - 64

    const onMouseMove = (ev: MouseEvent) => {
      const dx = ev.clientX - startX
      const dy = ev.clientY - startY

      let newW = startW, newH = startH, newX = startLeft, newY = startTop

      if (direction.includes('e')) newW = Math.max(MIN_W, Math.min(maxW, startW + dx))
      if (direction.includes('s')) newH = Math.max(MIN_H, Math.min(maxH, startH + dy))
      if (direction.includes('w')) { newW = Math.max(MIN_W, startW - dx); newX = startLeft + (startW - newW) }
      if (direction.includes('n')) { newH = Math.max(MIN_H, startH - dy); newY = startTop + (startH - newH) }

      newW = Math.round(newW / 8) * 8
      newH = Math.round(newH / 8) * 8

      updateWindowSize(id, newW, newH)
      moveWindow(id, newX, newY)
    }

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      rememberWindow(id)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  return (
    <div style={{ display: elsewhere ? 'none' : 'contents' }}>
    {snapPreview && (
      <div aria-hidden style={{
        position: 'fixed', zIndex: windowData.zIndex,
        ...previewRect(snapPreview),
        background: 'color-mix(in srgb, var(--color-blue) 12%, transparent)',
        outline: '2px solid var(--color-blue)', outlineOffset: '-6px',
        borderRadius: 'var(--radius-window)', pointerEvents: 'none',
      }} />
    )}
    <motion.div
      onMouseDown={() => focusWindow(id)}
      // Minimising pours the window into its taskbar button, then hides it
      // (visibility: hidden also takes it out of the Tab order)
      initial={false}
      animate={anim}
      transition={{
        duration: reduceMotion ? 0 : 0.28,
        times: [0, 0.45, 1],
        ease: windowData.minimised ? 'easeIn' : 'easeOut',
      }}
      aria-hidden={windowData.minimised || undefined}
      style={{
        pointerEvents: windowData.minimised ? 'none' : undefined,
        // Shrink toward the bottom edge, where the funnel narrows to the button
        transformOrigin: '50% 100%',
        position: 'absolute',
        left: windowData.x, top: windowData.y,
        width: windowData.width, height: windowData.height,
        zIndex: windowData.zIndex,
        // GNOME squares off maximised windows; the tiling profile keeps its radius
        borderRadius: (windowData.maximised || windowData.snapped) && profile === 'guest' ? '0' : 'var(--win-radius)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        // GNOME shows focus with a deeper shadow; the tiling profile with a border
        boxShadow: `${isActive ? 'var(--shadow-window)' : 'var(--shadow-menu)'}, 0 0 0 var(--win-border-width) ${isActive ? 'var(--win-border-active)' : 'var(--win-border)'}`,
      }}
    >
      {/* Resize handles — hidden when maximised */}
      {!windowData.maximised && !windowData.snapped && DIRECTIONS.map(dir => (
        <ResizeHandle key={dir} direction={dir} onResizeStart={handleResizeStart} />
      ))}

      {/* Titlebar */}
      <div
        onMouseDown={handleTitleMouseDown}
        onDoubleClick={() => maximiseWindow(id)}
        style={{
          height: 'var(--titlebar-height)', flexShrink: 0,
          backgroundColor: 'var(--titlebar-bg)',
          borderBottom: profile === 'guest' ? '1px solid var(--color-raised)' : 'none',
          // GNOME centres the title; the tiling profile keeps it left
          display: 'grid', gridTemplateColumns: profile === 'guest' ? '1fr auto 1fr' : 'auto 1fr auto',
          alignItems: 'center', gap: '8px',
          padding: profile === 'guest' ? '0 8px' : '0 4px 0 10px', userSelect: 'none', cursor: 'default',
        }}
      >
        {profile === 'guest' ? <span /> : <GlyphIcon iconId={iconId} size={14} />}
        <h2 style={{
          minWidth: 0, margin: 0, textAlign: profile === 'guest' ? 'center' : 'left',
          color: isActive ? 'var(--color-text)' : 'var(--color-muted)',
          fontSize: profile === 'guest' ? 'var(--text-md)' : 'var(--text-sm)', fontWeight: profile === 'guest' ? 700 : 500,
          fontFamily: profile === 'guest' ? 'var(--font-ui)' : 'var(--font-mono)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {profile === 'guest' ? windowData.title : windowData.title.toLowerCase()}
        </h2>

        {/* Window controls. stopPropagation keeps a click from starting a drag. */}
        <div style={{ display: 'flex', gap: profile === 'guest' ? '10px' : '2px', justifyContent: 'flex-end' }} onMouseDown={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}>
          <WindowButton round={profile === 'guest'} label="Minimise" icon="minimise" onClick={() => minimiseWindow(id)} />
          <WindowButton round={profile === 'guest'} label={windowData.maximised ? 'Restore' : 'Maximise'} icon="maximise" onClick={() => maximiseWindow(id)} />
          <WindowButton round={profile === 'guest'} label="Close" icon="close" danger onClick={() => closeWindow(id)} />
        </div>
      </div>

      {/* Content */}
      <div style={{
        flex: 1, overflow: 'hidden',
        backgroundColor:
          id.startsWith('browser')     ? 'var(--color-surface)' :
          id.startsWith('terminal')    ? 'var(--color-bg)' :
          id.startsWith('settings')    ? 'var(--color-surface)' :
          id.startsWith('files')       ? 'var(--color-surface)' :
          id.startsWith('fileviewer')  ? 'var(--color-surface)' :
          id.startsWith('music')       ? 'var(--color-bg)' :
          id.startsWith('photos')      ? 'var(--color-bg)' :
          id.startsWith('coderunner')   ? 'var(--color-bg)' :
          id.startsWith('calculator')    ? 'var(--color-bg)' :
          id.startsWith('weather')       ? 'var(--color-surface)' :
          id.startsWith('gamelibrary')   ? 'var(--color-surface)' :
          id.startsWith('picoracer')     ? 'var(--color-bg)' :
          id.startsWith('roguesurvivor') ? 'var(--color-bg)' :
          'var(--color-surface)',
        display: 'flex',
      }}>
        <Suspense fallback={<AppLoading />}>
        {id.startsWith('terminal')    && <Terminal />}
        {id.startsWith('browser')     && <BrowserApp initialUrl={windowData.initialPage} />}
        {id.startsWith('settings')    && <Settings />}
        {id.startsWith('files')       && <FileManager />}
        {id.startsWith('fileviewer')  && <FileViewer filename={windowData.initialPage ?? ''} />}
        {id.startsWith('music')       && <MusicPlayer />}
        {id.startsWith('photos')        && <PhotoViewer />}
        {id.startsWith('coderunner')    && <CodeRunner />}
        {id.startsWith('calculator')    && <Calculator />}
        {id.startsWith('weather')       && <WeatherApp />}
        {id.startsWith('gamelibrary')   && <GameLibrary />}
        {id.startsWith('picoracer')     && <PicoRacer />}
        {id.startsWith('roguesurvivor') && <RogueSurvivor />}
        {id.startsWith('help')          && <HelpApp />}
        </Suspense>
      </div>
    </motion.div>
    </div>
  )
}

/**
 * A window control. GNOME's are small grey circles (close stays grey);
 * the tiling profile's are flat, and close turns red on hover.
 */
function WindowButton({ label, icon, danger = false, round = false, onClick }: {
  label: string; icon: string; danger?: boolean; round?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="btn-reset hv-bg hv-fg"
      style={{
        '--bg': round ? 'color-mix(in srgb, var(--color-text) 10%, transparent)' : 'transparent',
        '--bg-hover': round ? 'color-mix(in srgb, var(--color-text) 17%, transparent)' : danger ? 'var(--color-red)' : 'var(--bar-hover)',
        '--fg': round ? 'var(--color-text)' : 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
        width: round ? 24 : 28, height: round ? 24 : 22, borderRadius: round ? 'var(--radius-round)' : 'var(--radius-control)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={14} />
    </button>
  )
}

function AppLoading() {
  return (
    <div role="status" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)', fontSize: 'var(--text-md)' }}>
      Loading…
    </div>
  )
}
