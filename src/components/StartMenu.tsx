import { useState, useMemo, useRef, useEffect } from 'react'
import { useSystemStore } from '../store/systemStore'
import { AppIcon } from './os/AppIcon'
import { Icon } from './os/Icon'
import { HOME_URL, GITHUB_URL } from '../config'
import { APP_REGISTRY, type AppCategory } from '../data/appRegistry'
import { desktopFiles, type DesktopFile } from '../data/desktopFiles'
import { openApp, openDesktopFile } from '../lib/launch'
import { useUserName } from '../hooks/useProfile'

// ── App catalogue ─────────────────────────────────────────────────────────

interface AppEntry {
  id: string
  name: string
  iconId: string
  /** Registry id of the app that opens this entry */
  appId: string
  category: AppCategory
  description: string
  initialPage?: string
}

// Every listed app from the registry, plus two portfolio shortcuts that
// open the Browser at a page
const ALL_APPS: AppEntry[] = [
  ...APP_REGISTRY.filter(a => !a.hidden).map(a => ({
    id: a.id, name: a.name, iconId: a.iconId, appId: a.id, category: a.category, description: a.description,
  })),
  { id: 'about',    name: 'About me', iconId: 'about',    appId: 'browser', category: 'portfolio', description: 'Dean\'s personal site', initialPage: HOME_URL },
  { id: 'projects', name: 'Projects', iconId: 'projects', appId: 'browser', category: 'portfolio', description: 'Dean\'s code on GitHub', initialPage: GITHUB_URL },
]

// Desktop files show up in search too
const FILE_ENTRIES = desktopFiles.filter(f => f.type === 'file')

const FAVOURITES = ['browser', 'terminal', 'files', 'music']

const CATEGORIES: { id: 'all' | AppEntry['category']; label: string; icon: string }[] = [
  { id: 'all',         label: 'All apps',         icon: 'grid' },
  { id: 'internet',    label: 'Internet',         icon: 'browser' },
  { id: 'system',      label: 'System tools',     icon: 'settings' },
  { id: 'portfolio',   label: 'Portfolio',        icon: 'projects' },
  { id: 'social',      label: 'Social',           icon: 'link' },
  { id: 'media',       label: 'Media',            icon: 'music' },
  { id: 'games',       label: 'Games',            icon: 'games' },
  { id: 'accessories', label: 'Accessories',      icon: 'calculator' },
]


// ── Component ─────────────────────────────────────────────────────────────

// onClose(true) also returns focus to the start button (used when cancelling)
export default function StartMenu({ onClose }: { onClose: (returnFocus?: boolean) => void }) {
  const [query, setQuery]     = useState('')
  const user = useUserName()
  const [category, setCategory] = useState<'all' | AppEntry['category']>('all')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => { searchRef.current?.focus() }, [])

  const q = query.trim().toLowerCase()
  const filtered = useMemo(() => ALL_APPS.filter(a => {
    const matchesCat = q || category === 'all' || a.category === category
    const matchesQuery = !q || a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q)
    return matchesCat && matchesQuery
  }), [q, category])
  const fileResults = useMemo(() => (q ? FILE_ENTRIES.filter(f => f.name.toLowerCase().includes(q)) : []), [q])

  const favApps = useMemo(() => ALL_APPS.filter(a => FAVOURITES.includes(a.id)), [])

  const launch = (app: AppEntry) => { openApp(app.appId, { initialPage: app.initialPage }); onClose() }
  const launchFile = (file: DesktopFile) => { openDesktopFile(file); onClose() }
  const resultsRef = useRef<HTMLDivElement>(null)

  // Enter opens the top result; the down arrow moves into the results
  const onSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (filtered[0]) launch(filtered[0])
      else if (fileResults[0]) launchFile(fileResults[0])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      resultsRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
    }
  }
  // Up and down arrows move between results
  const onResultsKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const items = [...(resultsRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'ArrowUp' && i <= 0) searchRef.current?.focus()
    else items[Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))]?.focus()
  }

  const menuH = 472

  return (
    <div
      role="dialog"
      aria-label="Start menu"
      onMouseDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
      onKeyDown={e => { if (e.key === 'Escape') onClose(true) }}
      style={{
        // Below a top bar, or above Guest's bottom panel
        position: 'absolute', top: 'var(--menu-top)', bottom: 'var(--menu-bottom)', left: 6,
        width: 540, height: menuH,
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-raised)',
        borderRadius: 'var(--radius-window)',
        boxShadow: 'var(--shadow-menu)',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden', zIndex: 2000,
        // Riced launchers are monospace; GNOME's stays in the UI font
        fontFamily: 'var(--font-chrome)',
      }}
    >
      {/* ── Header: user info ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '14px',
        padding: '16px 18px 12px',
        borderBottom: '1px solid var(--color-raised)',
        flexShrink: 0,
      }}>
        <AppIcon iconId="about" size={32} />
        <div>
          <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-md)', fontWeight: 600 }}>{user}</div>
          <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginTop: '1px' }}>DeanOS v2.1.0</div>
        </div>
        {/* Search */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '8px' }}>
          <div className="field" style={{
            flex: 1, display: 'flex', alignItems: 'center',
            backgroundColor: 'var(--color-bg)', border: '1px solid var(--color-raised)',
            borderRadius: 'var(--radius-window)', padding: '6px 12px', gap: '7px',
          }}>
            <span style={{ color: 'var(--color-muted)', display: 'flex' }}><Icon name="search" /></span>
            <input
              ref={searchRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={onSearchKey}
              placeholder="Search apps and files"
              aria-label="Search apps and files"
              style={{
                background: 'none', border: 'none', outline: 'none',
                color: 'var(--color-text)', fontSize: 'var(--text-base)', flex: 1, minWidth: 0,
                fontFamily: 'var(--font-chrome)',
              }}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="btn-reset hv-fg" style={{
                '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)', display: 'flex',
              }}><Icon name="close" /></button>
            )}
          </div>
        </div>
      </div>

      {/* ── Main body ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Left column: Favourites + Categories */}
        <div style={{
          width: 192, flexShrink: 0,
          borderRight: '1px solid var(--color-raised)',
          display: 'flex', flexDirection: 'column',
          overflowY: 'auto', padding: '10px 8px',
        }}>
          {/* Favourites — only shown when not searching */}
          {!query && (
            <>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 600, padding: '2px 10px 8px' }}>
                Favourites
              </div>
              {favApps.map(app => (
                <FavRow key={app.id} app={app} onLaunch={() => launch(app)} />
              ))}
              <div style={{ borderTop: '1px solid var(--color-raised)', margin: '10px 4px' }} />
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 600, padding: '2px 10px 8px' }}>
                Categories
              </div>
              {CATEGORIES.map(cat => (
                <CatRow
                  key={cat.id}
                  cat={cat}
                  active={category === cat.id}
                  onClick={() => setCategory(cat.id)}
                />
              ))}
            </>
          )}
          {query && (
            <div style={{ padding: '8px 10px', color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>
              Searching all apps and desktop files. Press Enter to open the top result.
            </div>
          )}
        </div>

        {/* Right column: App list */}
        <div ref={resultsRef} onKeyDown={onResultsKey} style={{ flex: 1, overflowY: 'auto', padding: '10px 6px' }}>
          {filtered.length === 0 && fileResults.length === 0 ? (
            <div role="status" style={{ padding: '24px 16px', color: 'var(--color-muted)', fontSize: 'var(--text-base)', textAlign: 'center' }}>
              Nothing matches "{query}". Try an app name like Terminal.
            </div>
          ) : (
            <>
              {q && filtered.length > 0 && <ResultHeading>Apps</ResultHeading>}
              {filtered.map(app => (
                <AppRow key={app.id} app={app} onLaunch={() => launch(app)} />
              ))}
              {fileResults.length > 0 && <ResultHeading>Files</ResultHeading>}
              {fileResults.map(f => (
                <AppRow
                  key={f.id}
                  app={{ id: f.id, name: f.name, iconId: f.iconId, appId: f.appId, category: 'accessories', description: 'Desktop file' }}
                  onLaunch={() => launchFile(f)}
                />
              ))}
            </>
          )}
        </div>
      </div>

      {/* ── Bottom bar: places + power ── */}
      <BottomBar onLaunch={launch} />
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────

function FavRow({ app, onLaunch }: { app: AppEntry; onLaunch: () => void }) {
  return (
    <button className="hv-bg" onClick={onLaunch} style={{
      '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '7px 10px', borderRadius: 'var(--radius-window)', border: 'none',
      color: 'var(--color-text)',
      fontSize: 'var(--text-sm)', cursor: 'pointer', width: '100%', textAlign: 'left',
      fontFamily: 'var(--font-chrome)', transition: 'background var(--duration-fast)',
    }}
    >
      <AppIcon iconId={app.iconId} size={22} />
      {app.name}
    </button>
  )
}

function CatRow({ cat, active, onClick }: {
  cat: (typeof CATEGORIES)[0]; active: boolean; onClick: () => void
}) {
  return (
    <button className="hv-bg" onClick={onClick} style={{
      '--bg': active ? 'var(--color-raised)' : 'transparent', '--bg-hover': 'var(--color-raised)',
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '7px 10px', borderRadius: 'var(--radius-window)', border: 'none',
      color: active ? 'var(--color-blue)' : 'var(--color-muted)',
      fontSize: 'var(--text-sm)', cursor: 'pointer', width: '100%', textAlign: 'left',
      fontFamily: 'var(--font-chrome)', transition: 'background var(--duration-fast), color var(--duration-fast)',
    }}
    >
      <Icon name={cat.icon} />
      {cat.label}
    </button>
  )
}

function AppRow({ app, onLaunch }: { app: AppEntry; onLaunch: () => void }) {
  return (
    <button className="hv-bg" onClick={onLaunch} style={{
      '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
      display: 'flex', alignItems: 'center', gap: '12px',
      padding: '8px 10px', borderRadius: 'var(--radius-window)', border: 'none',
      color: 'var(--color-text)',
      cursor: 'pointer', width: '100%', textAlign: 'left',
      fontFamily: 'var(--font-chrome)', transition: 'background var(--duration-fast)',
    }}
    >
      <AppIcon iconId={app.iconId} size={32} />
      <div>
        <div style={{ fontSize: 'var(--text-base)', fontWeight: 500, color: 'var(--color-text)' }}>{app.name}</div>
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: '1px' }}>{app.description}</div>
      </div>
    </button>
  )
}

function BottomBar({ onLaunch }: { onLaunch: (app: AppEntry) => void }) {
  const places: AppEntry[] = [
    { id: 'home',     name: 'Home',     iconId: 'files',    appId: 'files',    category: 'system',    description: 'Home folder' },
    { id: 'projects', name: 'Projects', iconId: 'projects', appId: 'browser',  category: 'portfolio', description: 'Dean\'s code on GitHub', initialPage: GITHUB_URL },
    { id: 'settings', name: 'Settings', iconId: 'settings', appId: 'settings', category: 'system',    description: 'System settings' },
  ]

  const iconBtn = (label: string, onClick: () => void, title: string): React.ReactNode => (
    <button className="hv-bg hv-fg" key={label} title={title} onClick={onClick} style={{
      '--bg': 'none', '--bg-hover': 'var(--color-raised)', '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px',
      border: 'none', 
      cursor: 'pointer', padding: '6px 10px', borderRadius: 'var(--radius-window)',
      fontSize: 'var(--text-xs)', fontFamily: 'var(--font-chrome)',
      transition: 'background var(--duration-fast), color var(--duration-fast)',
    }}
    >
      <Icon name={label} />
      {title}
    </button>
  )

  return (
    <div style={{
      borderTop: '1px solid var(--color-raised)', padding: '6px 12px',
      backgroundColor: 'var(--color-bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      flexShrink: 0,
    }}>
      {/* Places */}
      <div style={{ display: 'flex', gap: '2px' }}>
        {places.map(p => (
          <PlaceBtn key={p.id} app={p} onLaunch={() => onLaunch(p)} />
        ))}
      </div>

      {/* Power / session */}
      <div style={{ display: 'flex', gap: '2px' }}>
        {iconBtn('lock', () => useSystemStore.getState().activateScreensaver(), 'Lock')}
        {iconBtn('logout', () => useSystemStore.getState().logout(), 'Log out')}
        {iconBtn('power', () => useSystemStore.getState().shutdown(), 'Power off')}
      </div>
    </div>
  )
}

function PlaceBtn({ app, onLaunch }: { app: AppEntry; onLaunch: () => void }) {
  return (
    <button className="hv-bg hv-fg" onClick={onLaunch} title={app.name} style={{
      '--bg': 'none', '--bg-hover': 'var(--color-raised)', '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
      display: 'flex', alignItems: 'center', gap: '7px',
      border: 'none', 
      cursor: 'pointer', padding: '5px 10px', borderRadius: 'var(--radius-window)',
      fontSize: 'var(--text-sm)', fontFamily: 'var(--font-chrome)',
      transition: 'background var(--duration-fast), color var(--duration-fast)',
    }}
    >
      <AppIcon iconId={app.iconId} size={18} />
      {app.name}
    </button>
  )
}

function ResultHeading({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 600, padding: '6px 10px 4px' }}>
      {children}
    </div>
  )
}
