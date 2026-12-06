import { useState } from 'react'
import { AppIcon } from '../os/AppIcon'
import { useWindowStore } from '../../store/windowStore'

type VDir = '/home' | '/home/projects' | '/home/about'

interface VFile {
  name: string
  isDir: boolean
  size?: string
  modified?: string
}

const FS: Record<VDir, VFile[]> = {
  '/home': [
    { name: 'about',       isDir: true,  modified: 'Today' },
    { name: 'projects',    isDir: true,  modified: 'Today' },
    { name: 'DeanOS.md',   isDir: false, size: '1.2 KB', modified: 'Today' },
    { name: 'resume.txt',  isDir: false, size: '1.8 KB', modified: 'Today' },
  ],
  '/home/projects': [
    { name: 'DeanOS',    isDir: true, modified: 'Today' },
    { name: 'carhire',   isDir: true, modified: 'Today' },
    { name: 'portfolio', isDir: true, modified: 'Today' },
  ],
  '/home/about': [
    { name: 'coming_soon.txt', isDir: false, size: '0.1 KB', modified: 'Today' },
  ],
}

const PLACES: { label: string; path: VDir; iconId: string }[] = [
  { label: 'Home',     path: '/home',         iconId: 'about' },
  { label: 'Projects', path: '/home/projects', iconId: 'projects' },
  { label: 'About',    path: '/home/about',    iconId: 'folder' },
]

function dirAlias(d: VDir) {
  return d === '/home' ? '~' : d.replace('/home', '~')
}

export default function FileManager() {
  const { openWindow, windows, focusWindow } = useWindowStore()
  const [dir, setDir]       = useState<VDir>('/home')
  const [history, setHistory] = useState<VDir[]>(['/home'])
  const [histIdx, setHistIdx] = useState(0)
  const [view, setView]     = useState<'grid' | 'list'>('grid')
  const [selected, setSelected] = useState<string | null>(null)

  const files = FS[dir] ?? []
  const canBack = histIdx > 0
  const canFwd  = histIdx < history.length - 1

  function navigate(path: VDir) {
    const next = history.slice(0, histIdx + 1)
    next.push(path)
    setHistory(next)
    setHistIdx(next.length - 1)
    setDir(path)
    setSelected(null)
  }

  function goBack() {
    if (!canBack) return
    const idx = histIdx - 1
    setHistIdx(idx)
    setDir(history[idx])
    setSelected(null)
  }

  function goFwd() {
    if (!canFwd) return
    const idx = histIdx + 1
    setHistIdx(idx)
    setDir(history[idx])
    setSelected(null)
  }

  function handleDoubleClick(f: VFile) {
    if (f.isDir) {
      const target = `${dir}/${f.name}` as VDir
      if (FS[target]) navigate(target)
      return
    }
    // Open file in FileViewer
    const winId = `fileviewer-${f.name}`
    if (windows[winId]) { focusWindow(winId); return }
    openWindow({
      id: winId,
      title: f.name,
      x: 220, y: 100, width: 600, height: 500,
      zIndex: 1, minimised: false, maximised: false,
      preMaxX: 220, preMaxY: 100, preMaxWidth: 600, preMaxHeight: 500,
      initialPage: f.name,
    })
  }

  const btn = (active: boolean): React.CSSProperties => ({
    background: 'none', border: 'none', borderRadius: 'var(--radius-window)',
    padding: '5px 8px', cursor: active ? 'pointer' : 'default',
    color: active ? 'var(--color-text)' : 'var(--color-muted)', fontSize: 'var(--text-md)',
    transition: 'background var(--duration-fast)',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', backgroundColor: 'var(--color-surface)', fontFamily: 'var(--font-ui)' }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        padding: '6px 12px',
        backgroundColor: 'var(--color-surface)', borderBottom: '1px solid var(--color-raised)',
        flexShrink: 0,
      }}>
        {/* Nav buttons */}
        <button style={btn(canBack)} onClick={goBack}
          onMouseEnter={e => { if (canBack) e.currentTarget.style.background = 'var(--color-raised)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none' }}>
          ‹
        </button>
        <button style={btn(canFwd)} onClick={goFwd}
          onMouseEnter={e => { if (canFwd) e.currentTarget.style.background = 'var(--color-raised)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none' }}>
          ›
        </button>
        <button style={btn(dir !== '/home')} onClick={() => navigate('/home')}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--color-raised)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none' }}>
          ⌂
        </button>

        {/* Breadcrumb */}
        <div style={{
          flex: 1, marginLeft: '8px',
          backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
          padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '4px',
          fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)',
        }}>
          {dirAlias(dir).split('/').filter(Boolean).reduce<React.ReactNode[]>((acc, part, i) => {
            acc.push(<span key={`sep-${i}`} style={{ color: 'var(--color-muted)' }}>/</span>)
            acc.push(<span key={part} style={{ color: 'var(--color-blue)' }}>{part}</span>)
            return acc
          }, [<span key="root" style={{ color: 'var(--color-muted)' }}>dean</span>])}
        </div>

        {/* View toggles */}
        <div style={{ display: 'flex', gap: '2px', marginLeft: '8px' }}>
          {(['grid', 'list'] as const).map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              ...btn(true),
              background: view === v ? 'var(--color-raised)' : 'none',
              color: view === v ? 'var(--color-blue)' : 'var(--color-muted)',
              fontSize: 'var(--text-sm)', padding: '4px 8px',
            }}>
              {v === 'grid' ? '⊞' : '☰'}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Sidebar */}
        <div style={{
          width: 180, flexShrink: 0,
          backgroundColor: 'var(--color-surface)', borderRight: '1px solid var(--color-raised)',
          padding: '12px 8px', overflowY: 'auto',
        }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '4px 10px 8px', fontWeight: 600 }}>
            Places
          </div>
          {PLACES.map(p => (
            <button key={p.path} onClick={() => navigate(p.path)} style={{
              display: 'flex', alignItems: 'center', gap: '9px',
              padding: '7px 10px', borderRadius: 'var(--radius-window)', border: 'none',
              background: dir === p.path ? 'var(--color-raised)' : 'transparent',
              color: dir === p.path ? 'var(--color-blue)' : 'var(--color-text)',
              fontSize: 'var(--text-sm)', cursor: 'pointer', width: '100%', textAlign: 'left',
              fontFamily: 'var(--font-ui)', transition: 'background var(--duration-fast), color var(--duration-fast)',
            }}
              onMouseEnter={e => { if (dir !== p.path) e.currentTarget.style.background = 'var(--color-raised)' }}
              onMouseLeave={e => { if (dir !== p.path) e.currentTarget.style.background = 'transparent' }}
            >
              <AppIcon iconId={p.iconId} size={20} />
              {p.label}
            </button>
          ))}

          <div style={{ borderTop: '1px solid var(--color-raised)', margin: '12px 0 8px' }} />
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0 10px 8px', fontWeight: 600 }}>
            Bookmarks
          </div>
          <div style={{ padding: '4px 10px', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
            No bookmarks yet
          </div>
        </div>

        {/* Main area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
          {view === 'grid' ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignContent: 'start' }}>
              {files.map(f => (
                <div
                  key={f.name}
                  onClick={() => setSelected(f.name)}
                  onDoubleClick={() => handleDoubleClick(f)}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    gap: '6px', padding: '10px 8px', borderRadius: 'var(--radius-window)',
                    width: 84, cursor: 'default', userSelect: 'none',
                    backgroundColor: selected === f.name ? 'color-mix(in srgb, var(--color-blue) 14%, transparent)' : 'transparent',
                    border: selected === f.name ? '1px solid color-mix(in srgb, var(--color-blue) 30%, transparent)' : '1px solid transparent',
                    transition: 'background var(--duration-fast)',
                  }}
                  onMouseEnter={e => { if (selected !== f.name) e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--color-text) 4%, transparent)' }}
                  onMouseLeave={e => { if (selected !== f.name) e.currentTarget.style.backgroundColor = 'transparent' }}
                >
                  <AppIcon iconId={f.isDir ? 'folder' : 'document'} size={40} />
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text)', textAlign: 'center', wordBreak: 'break-word', lineHeight: 1.3 }}>
                    {f.name}
                  </span>
                </div>
              ))}
              {files.length === 0 && (
                <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-base)', padding: '20px' }}>
                  This folder is empty.
                </div>
              )}
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-raised)' }}>
                  {['Name', 'Size', 'Modified'].map(h => (
                    <th key={h} style={{ padding: '6px 12px', textAlign: 'left', fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 600, letterSpacing: '0.06em' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {files.map(f => (
                  <tr
                    key={f.name}
                    onClick={() => setSelected(f.name)}
                    onDoubleClick={() => handleDoubleClick(f)}
                    style={{
                      cursor: 'default', userSelect: 'none',
                      backgroundColor: selected === f.name ? 'color-mix(in srgb, var(--color-blue) 10%, transparent)' : 'transparent',
                      transition: 'background var(--duration-fast)',
                    }}
                    onMouseEnter={e => { if (selected !== f.name) (e.currentTarget as HTMLElement).style.backgroundColor = 'color-mix(in srgb, var(--color-text) 3%, transparent)' }}
                    onMouseLeave={e => { if (selected !== f.name) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent' }}
                  >
                    <td style={{ padding: '7px 12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <AppIcon iconId={f.isDir ? 'folder' : 'document'} size={20} />
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>{f.name}</span>
                      {f.isDir && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>folder</span>}
                    </td>
                    <td style={{ padding: '7px 12px', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                      {f.isDir ? '—' : (f.size ?? '—')}
                    </td>
                    <td style={{ padding: '7px 12px', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                      {f.modified ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        borderTop: '1px solid var(--color-raised)', padding: '4px 16px',
        backgroundColor: 'var(--color-surface)', flexShrink: 0,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
          {files.length} item{files.length !== 1 ? 's' : ''}
          {selected && ` — ${selected} selected`}
        </span>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
          dean@deanos:{dirAlias(dir)}
        </span>
      </div>
    </div>
  )
}
