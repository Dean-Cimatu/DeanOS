import { useWindowStore } from "../store/windowStore"
import type { WindowState } from "../store/windowStore"
import { useRef, useEffect } from 'react'
import Terminal from './Terminal'
import BrowserApp from './apps/BrowserApp'
import Settings from './apps/Settings'
import FileManager from './apps/FileManager'
import FileViewer from './apps/FileViewer'
import MusicPlayer from './apps/MusicPlayer'
import PhotoViewer from './apps/PhotoViewer'
import CodeRunner from './apps/CodeRunner'
import Calculator from './apps/Calculator'
import GameLibrary from './apps/GameLibrary'
import PicoRacer from './apps/PicoRacer'
import RogueSurvivor from './apps/RogueSurvivor'
import { MobileWeather as WeatherApp } from '../mobile/components/MobileWeather'
import ResizeHandle from './ResizeHandle'
import type { ResizeDirection } from './ResizeHandle'
import { APP_REGISTRY } from '../data/appRegistry'
import { AppIcon } from './os/AppIcon'
import { PixelIcon } from './os/PixelIcon'

interface WindowProps {
  id: string
  windowData: WindowState
}

const MIN_W = 320
const MIN_H = 240

const DIRECTIONS: ResizeDirection[] = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']

export default function Window({ id, windowData }: WindowProps) {
  const { closeWindow, focusWindow, moveWindow, minimiseWindow, maximiseWindow, updateWindowSize } = useWindowStore()

  // The focused window is the one on top. It gets the blue edge.
  const isActive = useWindowStore(s =>
    windowData.zIndex === Math.max(...Object.values(s.windows).filter(w => !w.minimised).map(w => w.zIndex)))
  const app = APP_REGISTRY.find(a => id === a.id || id.startsWith(a.id + '-'))
  const iconId = app?.iconId ?? id.split('-')[0]

  const isDragging = useRef(false)
  const dragStart = useRef({ mouseX: 0, mouseY: 0, winX: 0, winY: 0 })

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    dragStart.current = { mouseX: e.clientX, mouseY: e.clientY, winX: windowData.x, winY: windowData.y }
  }

  useEffect(() => {
    const onMove = (e: globalThis.MouseEvent) => {
      if (!isDragging.current) return
      moveWindow(id, dragStart.current.winX + (e.clientX - dragStart.current.mouseX), dragStart.current.winY + (e.clientY - dragStart.current.mouseY))
    }
    const onUp = () => { isDragging.current = false }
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
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  return (
    <div
      onMouseDown={() => focusWindow(id)}
      style={{
        position: 'absolute',
        left: windowData.x, top: windowData.y,
        width: windowData.width, height: windowData.height,
        zIndex: windowData.zIndex,
        borderRadius: windowData.maximised ? '0' : 'var(--radius-window)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        boxShadow: isActive
          ? 'var(--shadow-window), 0 0 0 1px var(--color-blue)'
          : 'var(--shadow-menu), 0 0 0 1px var(--color-raised)',
      }}
    >
      {/* Resize handles — hidden when maximised */}
      {!windowData.maximised && DIRECTIONS.map(dir => (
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
        {id.startsWith('terminal')    && <Terminal />}
        {id.startsWith('browser')     && <BrowserApp initialPage={windowData.initialPage} />}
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
      </div>
    </div>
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
