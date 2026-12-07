import { useEffect, useState } from 'react'
import { START_LINKS } from '../../../config'
import { useSystemStore } from '../../../store/systemStore'
import { toUrl } from '../../../lib/url'
import { Icon } from '../../os/Icon'

const greeting = (h: number) => (h < 5 ? 'Up late' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening')

/**
 * The Browser's home: a startpage like the ones people build for riced
 * setups. A clock, one search box and the links that matter. Dean's
 * profile gets the monospace, terminal-ish version.
 */
export default function StartPage({ onOpen }: { onOpen: (url: string) => void }) {
  const profile = useSystemStore(s => s.profile)
  const [now, setNow] = useState(new Date())
  const [query, setQuery] = useState('')

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(id)
  }, [])

  const riced = profile === 'dean'
  const font = riced ? 'var(--font-mono)' : 'var(--font-ui)'

  // An address opens; anything else searches Wikipedia
  const submit = () => {
    const q = query.trim()
    if (!q) return
    onOpen(toUrl(q) ?? `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`)
  }

  return (
    <div style={{
      height: '100%', overflowY: 'auto', background: 'var(--color-bg)', fontFamily: font,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '32px 24px', gap: '28px',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 'var(--text-4xl)', fontWeight: riced ? 400 : 300, color: 'var(--color-text)', lineHeight: 1 }}>
          {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
        </div>
        <div style={{ marginTop: 10, fontSize: 'var(--text-lg)', color: 'var(--color-muted)' }}>
          {riced
            ? <><span style={{ color: 'var(--color-blue)' }}>dean</span>@deanos <span style={{ color: 'var(--color-green)' }}>~</span> {greeting(now.getHours()).toLowerCase()}</>
            : `${greeting(now.getHours())}`}
        </div>
      </div>

      <form
        className="field"
        onSubmit={e => { e.preventDefault(); submit() }}
        style={{
          width: '100%', maxWidth: 520, display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--color-surface)', border: '1px solid var(--color-raised)',
          borderRadius: riced ? 'var(--radius-control)' : 'var(--radius-round)', padding: '10px 16px',
        }}
      >
        <span style={{ color: 'var(--color-muted)', display: 'flex' }}><Icon name="search" /></span>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="Search Wikipedia or type an address"
          placeholder="Search Wikipedia or type an address"
          spellCheck={false}
          style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', color: 'var(--color-text)', fontSize: 'var(--text-md)', fontFamily: font }}
        />
      </form>

      <nav aria-label="Links" style={{
        width: '100%', maxWidth: 520, display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8,
      }}>
        {START_LINKS.map(l => (
          <button
            key={l.url}
            type="button"
            onClick={() => onOpen(l.url)}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'var(--color-surface)', '--bg-hover': 'var(--color-raised)',
              border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
              padding: '10px 12px', textAlign: 'left',
            }}
          >
            <span style={{ display: 'block', fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--color-text)' }}>{l.label}</span>
            <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.note}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
