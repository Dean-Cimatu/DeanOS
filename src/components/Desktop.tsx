import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useWindowStore } from '../store/windowStore'
import Window from './Window'
import StartMenu from './StartMenu'
import { desktopFiles } from '../data/desktopFiles'
import FileIcon from './FileIcon'
import { useSystemStore } from '../store/systemStore'
import { useSettingsStore } from '../store/settingsStore'
import { ClockWidget } from './os/tray/ClockWidget'
import { BatteryWidget } from './os/tray/BatteryWidget'
import { WiFiWidget } from './os/tray/WiFiWidget'
import { VolumeWidget } from './os/tray/VolumeWidget'
import { NotificationBell } from './os/tray/NotificationBell'
import { WeatherWidget } from './os/tray/WeatherWidget'
import { NotificationCentre } from './os/NotificationCentre'
import ToastContainer from './os/ToastContainer'
import { ContextMenu } from './os/ContextMenu'
import Screensaver from './os/Screensaver'
import { useWallpaper } from '../lib/wallpaper'
import { TaskbarWindows } from './os/TaskbarWindows'
import { matchShortcut, isTyping } from '../lib/shortcuts'
import { openApp } from '../lib/launch'

export default function Desktop() {
  const windows = useWindowStore(s => s.windows)
  const wallpaper = useSettingsStore(s => s.wallpaper)
  const wallpaperStyle = useWallpaper(wallpaper)
  const loggedIn = useSystemStore(s => s.loggedIn)
  const screensaver = useSystemStore(s => s.screensaver)
  const { addNotification, lock, logout, shutdown, restart } = useSystemStore()

  type TrayPanel = 'notif' | 'weather' | 'wifi' | 'volume' | 'battery' | 'clock' | null
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeTray, setActiveTray] = useState<TrayPanel>(null)
  const toggleTray = (key: Exclude<TrayPanel, null>) =>
    setActiveTray(a => a === key ? null : key)

  const [desktopCtx, setDesktopCtx] = useState<{ x: number; y: number } | null>(null)

  const menuRef = useRef<HTMLDivElement>(null)
  const startBtnRef = useRef<HTMLButtonElement>(null)

  // Close start menu on any mousedown outside it (capture phase so stopPropagation
  // in child components doesn't interfere)
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current?.contains(e.target as Node)) return
      if (startBtnRef.current?.contains(e.target as Node)) return
      setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler, true)
    return () => document.removeEventListener('mousedown', handler, true)
  }, [menuOpen])

  // Desktop keyboard shortcuts (the list lives in lib/shortcuts.ts)
  useEffect(() => {
    let superAlone = false
    const onKeyDown = (e: KeyboardEvent) => {
      // Super/Cmd pressed and released on its own toggles the start menu
      superAlone = e.key === 'Meta' || e.key === 'OS'
      if (isTyping(e.target)) return
      const action = matchShortcut(e)
      if (!action) return
      e.preventDefault()
      const ws = useWindowStore.getState()
      const open = Object.values(ws.windows).filter(w => !w.minimised).sort((a, b) => b.zIndex - a.zIndex)
      const top = open[0]
      if (action === 'startMenu') { setMenuOpen(o => !o); setActiveTray(null) }
      else if (action === 'help') openApp('help')
      else if (action === 'nextWindow') {
        // Bring the window at the back to the front, so repeated presses
        // cycle through every window (minimised ones included)
        const back = Object.values(ws.windows).sort((a, b) => a.zIndex - b.zIndex)[0]
        if (back) ws.focusWindow(back.id)
      }
      else if (!top) return
      else if (action === 'snapLeft') ws.snapWindow(top.id, 'left')
      else if (action === 'snapRight') ws.snapWindow(top.id, 'right')
      else if (action === 'maximise') ws.maximiseWindow(top.id)
      else if (action === 'restore') {
        if (top.maximised || top.snapped) ws.restoreWindow(top.id)
        else ws.minimiseWindow(top.id)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key === 'Meta' || e.key === 'OS') && superAlone) { setMenuOpen(o => !o); setActiveTray(null) }
      superAlone = false
    }
    const reset = () => { superAlone = false }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', reset)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', reset)
    }
  }, [])

  // Escape closes whichever tray popover is open
  useEffect(() => {
    if (!activeTray) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setActiveTray(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeTray])

  useEffect(() => {
    if (!loggedIn) return
    const t1 = setTimeout(() => addNotification({ type: 'info', title: 'Welcome back, dean.', message: 'DeanOS v2.1.0 loaded successfully.' }), 1200)
    const t2 = setTimeout(() => addNotification({ type: 'success', title: 'CV is live', message: 'Open Browser → CV to view it.' }), 3500)
    const t3 = setTimeout(() => addNotification({ type: 'success', title: 'Car Hire System', message: 'carhire.deancimatu.com is live.' }), 10000)
    const t4 = setTimeout(() => addNotification({ type: 'info', title: 'Portfolio updated', message: '7 projects available in the Browser app.' }), 20000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [loggedIn])

  return (
    <div
      style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}
      onMouseDown={() => setActiveTray(null)}
    >
      {/* Desktop area */}
      <div
        style={{
          flex: 1, ...wallpaperStyle,
          position: 'relative', overflow: 'hidden',
        }}
        onMouseDown={e => { if (e.target === e.currentTarget) setDesktopCtx(null) }}
        onContextMenu={e => {
          if (e.target !== e.currentTarget) return
          e.preventDefault()
          setDesktopCtx({ x: e.clientX, y: e.clientY })
        }}
      >
        {/* Desktop Icons */}
        <div
          style={{
            position: 'absolute', top: 0, left: 0, bottom: 40,
            display: 'grid',
            gridAutoFlow: 'column',
            gridTemplateRows: 'repeat(auto-fill, 100px)',
            gridAutoColumns: '96px',
            gap: '4px',
            padding: '16px 12px',
            alignContent: 'start',
            zIndex: 0,
          }}
          onClick={e => e.stopPropagation()}
        >
          {desktopFiles.map(file => <FileIcon key={file.id} file={file} />)}
        </div>

        {/* Windows. Minimised ones stay mounted (just hidden), so an app
            keeps its state, like terminal history, until it's closed. */}
        {Object.entries(windows).map(([id, windowData]) =>
          <Window key={id} id={id} windowData={windowData} />
        )}

        {/* Start Menu */}
        {menuOpen && (
          <div ref={menuRef} onClick={e => e.stopPropagation()}>
            <StartMenu onClose={returnFocus => { setMenuOpen(false); if (returnFocus) startBtnRef.current?.focus() }} />
          </div>
        )}

        {/* Notification Centre */}
        <AnimatePresence>
          {activeTray === 'notif' && <NotificationCentre onClose={() => setActiveTray(null)} />}
        </AnimatePresence>

        {/* Desktop context menu */}
        {desktopCtx && (
          <ContextMenu
            position={desktopCtx}
            onClose={() => setDesktopCtx(null)}
            items={[
              {
                label: 'Change wallpaper', icon: 'photos',
                onClick: () => addNotification({ type: 'info', title: 'Wallpaper', message: 'Open Settings to change the wallpaper.' }),
              },
              {
                label: 'Refresh desktop', icon: 'refresh',
                onClick: () => addNotification({ type: 'success', title: 'Desktop refreshed', message: '' }),
              },
              { label: '', divider: true },
              { label: 'Lock screen', icon: 'lock', onClick: lock },
              { label: '', divider: true },
              { label: 'Log out',      icon: 'logout', onClick: logout,   danger: true },
              { label: 'Restart',      icon: 'refresh', onClick: restart,  danger: false },
              { label: 'Shut down',    icon: 'power', onClick: shutdown, danger: true },
            ]}
          />
        )}
      </div>

      {/* Screensaver overlay */}
      <AnimatePresence>
        {screensaver && <Screensaver key="screensaver" />}
      </AnimatePresence>

      {/* Toast notifications */}
      <ToastContainer />

      {/* Taskbar */}
      <div
        style={{
          height: '40px', backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-raised)',
          display: 'flex', alignItems: 'center',
          padding: '0 6px', zIndex: 1000, flexShrink: 0,
        }}
      >
        {/* Left: Start button */}
        <button
          ref={startBtnRef}
          aria-label="Start menu"
          aria-expanded={menuOpen}
          onMouseDown={e => e.stopPropagation()}
          onClick={() => { setMenuOpen(o => !o); setActiveTray(null) }}
          className="btn-reset hv-bg"
          style={{
            '--bg': menuOpen ? 'var(--color-raised)' : 'transparent', '--bg-hover': 'var(--color-raised)',
            boxShadow: menuOpen ? 'inset 0 -2px 0 var(--color-blue)' : 'none',
            borderRadius: 'var(--radius-control)', padding: '0 12px', height: '30px',
            fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--color-blue)',
          }}
        >
          DeanOS
        </button>

        <TaskbarWindows />

        {/* Right: System Tray */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
          <NotificationBell open={activeTray === 'notif'} onToggle={() => toggleTray('notif')} />
          <WeatherWidget open={activeTray === 'weather'} onToggle={() => toggleTray('weather')} />
          <WiFiWidget open={activeTray === 'wifi'} onToggle={() => toggleTray('wifi')} />
          <VolumeWidget open={activeTray === 'volume'} onToggle={() => toggleTray('volume')} />
          <BatteryWidget open={activeTray === 'battery'} onToggle={() => toggleTray('battery')} />
          <ClockWidget open={activeTray === 'clock'} onToggle={() => toggleTray('clock')} />
        </div>
      </div>
    </div>
  )
}
