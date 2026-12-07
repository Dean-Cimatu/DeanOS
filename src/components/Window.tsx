import { useWindowStore } from "../store/windowStore"
import type { WindowState } from "../store/windowStore"
import { useRef, useEffect, useState, lazy, Suspense } from 'react'
import ResizeHandle from './ResizeHandle'
import type { ResizeDirection } from './ResizeHandle'
import { appForWindow } from '../data/appRegistry'
import { AppIcon } from './os/AppIcon'
import { PixelIcon } from './os/PixelIcon'
import { motion, useReducedMotion } from 'framer-motion'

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

const DIRECTIONS: ResizeDirection[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']

type SnapTarget = 'left' | 'right' | 'max' | null

export default function Window({ id, windowData }: WindowProps) {
  const { closeWindow, focusWindow, moveWindow, minimiseWindow, maximiseWindow, updateWindowSize, snapWindow, restoreWindow, rememberWindow } = useWindowStore()

  // The focused window is the one on top. It gets the blue edge.
  const isActive = useWindowStore(s =>
    windowData.zIndex === Math.max(...Object.values(s.windows).filter(w => !w.minimised).map(w => w.zIndex)))
  const app = appForWindow(id)
  const reduceMotion = useReducedMotion()

  /** Offset from the window's centre to its taskbar button's centre. */
  const towardsTaskbar = () => {
    const btn = document.querySelector(`[data-window-id="${CSS.escape(id)}"]`)?.getBoundingClientRect()
    if (!btn) return { x: 0, y: window.innerHeight - windowData.y }
    return {
      x: btn.left + btn.width / 2 - (windowData.x + windowData.width / 2),
      y: btn.top + btn.height / 2 - (windowData.y + windowData.height / 2),
    }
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
      const target: SnapTarget = e.clientY <= 2 ? 'max'
        : e.clientX <= 4 ? 'left'
        : e.clientX >= window.innerWidth - 5 ? 'right'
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
    <>
    {snapPreview && (
      <div aria-hidden style={{
        position: 'fixed', top: 0, bottom: 40, zIndex: windowData.zIndex,
        left: snapPreview === 'right' ? '50%' : 0,
        right: snapPreview === 'left' ? '50%' : 0,
        background: 'color-mix(in srgb, var(--color-blue) 12%, transparent)',
        outline: '2px solid var(--color-blue)', outlineOffset: '-6px',
        borderRadius: 'var(--radius-window)', pointerEvents: 'none',
      }} />
    )}
    <motion.div
      onMouseDown={() => focusWindow(id)}
      // Minimising shrinks the window into its taskbar button, then hides it
      // (visibility: hidden also takes it out of the Tab order)
      initial={false}
      animate={windowData.minimised
        ? { ...towardsTaskbar(), opacity: 0, scale: 0.2, transitionEnd: { visibility: 'hidden' } }
        : { x: 0, y: 0, opacity: 1, scale: 1, visibility: 'visible' }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      aria-hidden={windowData.minimised || undefined}
      style={{
        pointerEvents: windowData.minimised ? 'none' : undefined,
        position: 'absolute',
        left: windowData.x, top: windowData.y,
        width: windowData.width, height: windowData.height,
        zIndex: windowData.zIndex,
        borderRadius: windowData.maximised || windowData.snapped ? '0' : 'var(--radius-window)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        boxShadow: isActive
          ? 'var(--shadow-window), 0 0 0 1px var(--color-blue)'
          : 'var(--shadow-menu), 0 0 0 1px var(--color-raised)',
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
          height: '36px', flexShrink: 0,
          backgroundColor: 'var(--color-raised)',
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '0 4px 0 10px', userSelect: 'none', cursor: 'default',
        }}
      >
        <AppIcon iconId={iconId} size={16} />
        <h2 style={{
          flex: 1, minWidth: 0, margin: 0,
          color: isActive ? 'var(--color-text)' : 'var(--color-muted)',
          fontSize: 'var(--text-base)', fontWeight: 600, fontFamily: 'var(--font-ui)',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {windowData.title}
        </h2>

        {/* Window controls. stopPropagation keeps a click from starting a drag. */}
        <div style={{ display: 'flex', gap: '2px' }} onMouseDown={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}>
          <WindowButton label="Minimise" icon="minimise" onClick={() => minimiseWindow(id)} />
          <WindowButton label={windowData.maximised ? 'Restore' : 'Maximise'} icon="maximise" onClick={() => maximiseWindow(id)} />
          <WindowButton label="Close" icon="close" danger onClick={() => closeWindow(id)} />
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
    </>
  )
}

function WindowButton({ label, icon, danger = false, onClick }: {
  label: string; icon: string; danger?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="btn-reset hv-bg hv-fg"
      style={{
        '--bg': 'transparent', '--bg-hover': danger ? 'var(--color-red)' : 'var(--color-surface)',
        '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
        width: 32, height: 28, borderRadius: 'var(--radius-control)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <PixelIcon name={icon} />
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
