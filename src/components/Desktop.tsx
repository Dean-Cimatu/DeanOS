import { useState, useEffect, useRef } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useWindowStore } from '../store/windowStore'
import Window from './Window'
import StartMenu from './StartMenu'
import Launcher from './shell/Launcher'
import { desktopFiles } from '../data/desktopFiles'
import FileIcon from './FileIcon'
import { useSystemStore } from '../store/systemStore'
import { useSettingsStore } from '../store/settingsStore'
import { NotificationCentre } from './os/NotificationCentre'
import ToastContainer from './os/ToastContainer'
import { ContextMenu } from './os/ContextMenu'
import Screensaver from './os/Screensaver'
import { useWallpaper } from '../lib/wallpaper'
import { matchShortcut, matchWorkspaceKey, isTyping } from '../lib/shortcuts'
import { openApp } from '../lib/launch'
import { GuestPanel } from './shell/GuestPanel'
import { Waybar } from './shell/Waybar'
import type { TrayPanel } from './shell/TrayModules'
import { useProfile } from '../hooks/useProfile'
import { setWorkArea } from '../lib/workArea'

export default function Desktop() {
  const windows = useWindowStore(s => s.windows)
  const wallpaper = useSettingsStore(s => s.wallpaper)
  const wallpaperStyle = useWallpaper(wallpaper)
  const profile = useProfile()

  // Publish the desktop's free space (between the bars and the dock) so
  // maximise, snapping and edge detection fit it. Dean's tiling profile
  // also leaves a gap around tiled windows.
  const areaRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const publish = () => {
      const r = el.getBoundingClientRect()
      const gap = parseFloat(getComputedStyle(el).getPropertyValue('--tiling-gap')) || 0
      setWorkArea({ left: r.left, top: r.top, width: r.width, height: r.height, gap })
    }
    publish()
    const ro = new ResizeObserver(publish)
    ro.observe(el)
    return () => ro.disconnect()
  }, [profile])
  const loggedIn = useSystemStore(s => s.loggedIn)
  const screensaver = useSystemStore(s => s.screensaver)
  const { addNotification, lock, logout, shutdown, restart } = useSystemStore()

  const [menuOpen, setMenuOpen] = useState(false)
  // Cancelling (Escape) puts focus back on the button that opened the menu
  const closeMenu = (returnFocus?: boolean) => { setMenuOpen(false); if (returnFocus) startBtnRef.current?.focus() }
  const [activeTray, setActiveTray] = useState<TrayPanel | null>(null)
  const toggleTray = (key: TrayPanel) =>
    setActiveTray(a => a === key ? null : key)

  const [desktopCtx, setDesktopCtx] = useState<{ x: number; y: number } | null>(null)

  const menuRef = useRef<HTMLDivElement>(null)
  const startBtnRef = useRef<HTMLButtonElement>(null)

  const barProps = {
    menuOpen, menuRef: startBtnRef,
    onMenu: () => { setMenuOpen(o => !o); setActiveTray(null) },
    active: activeTray, toggle: toggleTray,
  }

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

  // Each login starts on workspace 1
  useEffect(() => { useWindowStore.getState().switchWorkspace(1) }, [])

  // Desktop keyboard shortcuts (the list lives in lib/shortcuts.ts)
  useEffect(() => {
    let superAlone = false
    const onKeyDown = (e: KeyboardEvent) => {
      // Super/Cmd pressed and released on its own toggles the start menu
      superAlone = e.key === 'Meta' || e.key === 'OS'
      if (isTyping(e.target)) return
      const ws = useWindowStore.getState()
      // The windows on this workspace, front to back
      const here = Object.values(ws.windows).filter(w => w.workspace === ws.activeWorkspace)
      const open = here.filter(w => !w.minimised).sort((a, b) => b.zIndex - a.zIndex)

      const wsKey = useSystemStore.getState().profile === 'dean' ? matchWorkspaceKey(e) : null
      if (wsKey) {
        e.preventDefault()
        if (!wsKey.move) ws.switchWorkspace(wsKey.n)
        else if (open[0]) ws.moveToWorkspace(open[0].id, wsKey.n)
        return
      }

      const action = matchShortcut(e)
      if (!action) return
      e.preventDefault()
      const top = open[0]
      if (action === 'startMenu') { setMenuOpen(o => !o); setActiveTray(null) }
      else if (action === 'help') openApp('help')
      else if (action === 'nextWindow') {
        // Bring the window at the back to the front, so repeated presses
        // cycle through every window on this workspace (minimised ones included)
        const back = [...here].sort((a, b) => a.zIndex - b.zIndex)[0]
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

  // One quiet welcome after logging in, nothing else
  useEffect(() => {
    if (!loggedIn) return
    const welcome = useSystemStore.getState().profile === 'dean' ? 'Welcome back, dean.' : 'Welcome to DeanOS.'
    const t = setTimeout(() => addNotification({ type: 'info', title: welcome, message: 'DeanOS v2.1.0' }), 1200)
    return () => clearTimeout(t)
  }, [loggedIn])

  return (
    <div
      style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', ...wallpaperStyle }}
      onMouseDown={() => setActiveTray(null)}
    >
      {/* Dean's bar runs along the top */}
      {profile === 'dean' && <Waybar {...barProps} />}

      {/* Desktop area: the space windows can use */}
      <div
        ref={areaRef}
        style={{
          // Its own stacking layer, so windows and toasts never cover a bar's popovers
          flex: 1, position: 'relative', overflow: 'hidden', zIndex: 0,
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
            position: 'absolute', top: 0, left: 0, bottom: 0,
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

        {/* Guest's start menu, or Dean's rofi-style launcher */}
        {menuOpen && (
          <div ref={menuRef} onClick={e => e.stopPropagation()}>
            {profile === 'dean'
              ? <Launcher onClose={closeMenu} />
              : <StartMenu onClose={closeMenu} />}
          </div>
        )}

        {/* Toast notifications, kept inside the desktop area so they clear the bars */}
        <ToastContainer />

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

      {/* Guest's panel runs along the bottom */}
      {profile === 'guest' && <GuestPanel {...barProps} />}
    </div>
  )
}
