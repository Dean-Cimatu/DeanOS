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

const WALLPAPERS: Record<string, string> = {
  aurora: [
    'radial-gradient(ellipse 80% 50% at 16% 24%, color-mix(in srgb, var(--color-blue) 22%, transparent) 0%, transparent 55%)',
    'radial-gradient(ellipse 60% 44% at 83% 72%, color-mix(in srgb, var(--color-blue) 18%, transparent) 0%, transparent 50%)',
    'radial-gradient(ellipse 50% 35% at 50% 105%, color-mix(in srgb, var(--color-blue) 25%, transparent) 0%, transparent 40%)',
    'linear-gradient(165deg, var(--color-shadow) 0%, var(--color-bg) 48%, var(--color-bg) 100%)',
  ].join(', '),
  grid: [
    'repeating-linear-gradient(0deg, transparent, transparent 39px, color-mix(in srgb, var(--color-raised) 22%, transparent) 39px, color-mix(in srgb, var(--color-raised) 22%, transparent) 40px)',
    'repeating-linear-gradient(90deg, transparent, transparent 39px, color-mix(in srgb, var(--color-raised) 22%, transparent) 39px, color-mix(in srgb, var(--color-raised) 22%, transparent) 40px)',
    'linear-gradient(155deg, var(--color-shadow) 0%, var(--color-bg) 100%)',
  ].join(', '),
  minimal: 'linear-gradient(160deg, var(--color-bg) 0%, var(--color-bg) 55%, var(--color-bg) 100%)',
}

export default function Desktop() {
  const windows = useWindowStore(s => s.windows)
  const wallpaper = useSettingsStore(s => s.wallpaper)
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
          flex: 1, background: WALLPAPERS[wallpaper] ?? WALLPAPERS.aurora,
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

        {/* Windows */}
        {Object.entries(windows).map(([id, windowData]) =>
          !windowData.minimised && <Window key={id} id={id} windowData={windowData} />
        )}

        {/* Start Menu */}
        {menuOpen && (
          <div ref={menuRef} onClick={e => e.stopPropagation()}>
            <StartMenu />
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
          height: '40px', backgroundColor: 'color-mix(in srgb, var(--color-bg) 95%, transparent)', borderTop: '1px solid var(--color-raised)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 8px', backdropFilter: 'blur(8px)', zIndex: 1000, flexShrink: 0,
        }}
      >
        {/* Left: Start button */}
        <button
          ref={startBtnRef}
          aria-label="Start menu"
          aria-expanded={menuOpen}
          onMouseDown={e => e.stopPropagation()}
          onClick={() => { setMenuOpen(o => !o); setActiveTray(null) }}
          style={{
            backgroundColor: menuOpen ? 'var(--color-blue)' : 'var(--color-raised)', color: menuOpen ? 'var(--color-muted)' : 'var(--color-text)',
            border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)', padding: '4px 14px',
            fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', fontWeight: 600,
            cursor: 'pointer', transition: 'background-color var(--duration-fast), color var(--duration-fast)',
          }}
        >
          D
        </button>

        {/* Right: System Tray */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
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
