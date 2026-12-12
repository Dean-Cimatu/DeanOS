import { useEffect, useState } from 'react'
import { START_URL, BOOKMARKS, FRAMEABLE_HOSTS } from '../../config'
import StartPage from './browser/StartPage'
import ReaderView from './browser/reader/ReaderView'
import { readerFor } from './browser/reader/routes'
import { clearReaderCache } from './browser/reader/api'
import { toUrl } from '../../lib/url'
import { Icon } from '../os/Icon'

// A page that has not loaded after this long gets the fallback card
const LOAD_TIMEOUT_MS = 8000

type Status = 'loading' | 'loaded' | 'blocked' | 'timeout'


/** Only hosts known to allow framing load in the window by default. */
function isFrameable(url: string): boolean {
  const host = new URL(url).hostname
  return FRAMEABLE_HOSTS.some(h => host === h || host.endsWith('.' + h))
}

const hostOf = (url: string) => (url === START_URL ? 'Start' : new URL(url).hostname.replace(/^www\./, ''))

export default function BrowserApp({ initialUrl = START_URL }: { initialUrl?: string }) {
  // Our own history: pages opened from the address bar and bookmarks.
  // Clicks inside a framed site are invisible to us (the browser hides
  // another site's page for security), so they don't appear here.
  const [history, setHistory] = useState<string[]>([initialUrl])
  const [index, setIndex] = useState(0)
  const [address, setAddress] = useState(initialUrl)
  const [addressError, setAddressError] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const [loaded, setLoaded] = useState<string | null>(null)
  const [timedOut, setTimedOut] = useState<string | null>(null)

  // Sites the visitor chose to try in the window anyway
  const [forced, setForced] = useState<string[]>([])

  const url = history[index]
  const isStart = url === START_URL
  // Wikipedia, Hacker News and GitHub pages are drawn by the Browser itself
  const reader = isStart ? null : readerFor(url)
  const inFrame = !isStart && !reader
  const blocked = inFrame && !isFrameable(url) && !forced.includes(url)
  // Each load attempt has its own key, so a reload starts fresh
  const attempt = `${url}#${reloadKey}`
  const status: Status = blocked ? 'blocked'
    : loaded === attempt ? 'loaded'
    : timedOut === attempt ? 'timeout'
    : 'loading'

  // A timer catches pages that never finish loading
  useEffect(() => {
    if (blocked || !inFrame) return
    const t = setTimeout(() => setTimedOut(attempt), LOAD_TIMEOUT_MS)
    return () => clearTimeout(t)
  }, [attempt, blocked, inFrame])

  const go = (i: number) => { setIndex(i); setAddress(history[i]); setAddressError(false) }

  const open = (next: string) => {
    setAddress(next)
    setAddressError(false)
    if (next === url) { setReloadKey(k => k + 1); return }
    setHistory(h => [...h.slice(0, index + 1), next])
    setIndex(index + 1)
  }

  const submitAddress = () => {
    const next = toUrl(address)
    if (next) open(next)
    else setAddressError(true)
  }

  const showFrame = status === 'loading' || status === 'loaded'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', background: 'var(--color-surface)' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', padding: '6px 8px', borderBottom: '1px solid var(--color-raised)', flexShrink: 0 }}>
        <ToolButton label="Back" icon="back" disabled={index === 0} onClick={() => go(index - 1)} />
        <ToolButton label="Forward" icon="forward" disabled={index >= history.length - 1} onClick={() => go(index + 1)} />
        <ToolButton label="Reload" icon="refresh" onClick={() => { clearReaderCache(); setReloadKey(k => k + 1) }} />
        <ToolButton label="Home" icon="home" onClick={() => open(START_URL)} />

        <form
          className="field"
          onSubmit={e => { e.preventDefault(); submitAddress() }}
          style={{
            flex: 1, minWidth: 0, margin: '0 4px',
            display: 'flex', alignItems: 'center',
            background: 'var(--color-bg)',
            border: `1px solid ${addressError ? 'var(--color-red)' : 'var(--color-raised)'}`,
            borderRadius: 'var(--radius-control)', padding: '0 10px', height: '30px',
          }}
        >
          <input
            value={address}
            onChange={e => { setAddress(e.target.value); setAddressError(false) }}
            onFocus={e => e.currentTarget.select()}
            aria-label="Address"
            aria-invalid={addressError}
            aria-describedby={addressError ? 'address-error' : undefined}
            spellCheck={false}
            autoCapitalize="off"
            style={{
              flex: 1, minWidth: 0, background: 'none', border: 'none',
              color: 'var(--color-text)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-ui)',
            }}
          />
          {/* Says plainly that this isn't the real page, which the site won't allow in a window */}
          {reader && (
            <span
              title={`DeanOS draws this ${reader} page itself from ${reader}'s public API. Use "Open in new tab" for the real page.`}
              style={{
                flexShrink: 0, marginLeft: 8, padding: '1px 8px', whiteSpace: 'nowrap',
                fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-xs)', color: 'var(--color-muted)',
                border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-control)',
              }}
            >
              Reader view
            </span>
          )}
        </form>

        {!isStart && <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          title="Open in new tab"
          aria-label="Open in new tab"
          className="hv-bg hv-fg"
          style={{
            '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
            '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
            width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <Icon name="external" />
        </a>}
      </div>

      {/* Bookmarks */}
      <nav aria-label="Bookmarks" style={{ fontFamily: 'var(--font-chrome)', display: 'flex', gap: '2px', padding: '4px 8px', borderBottom: '1px solid var(--color-raised)', flexShrink: 0, overflowX: 'auto' }}>
        {BOOKMARKS.map(b => (
          <button
            key={b.url}
            type="button"
            onClick={() => open(b.url)}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
              padding: '4px 10px', borderRadius: 'var(--radius-control)',
              fontSize: 'var(--text-sm)', color: 'var(--color-text)', whiteSpace: 'nowrap',
            }}
          >
            {b.label}
          </button>
        ))}
      </nav>

      {addressError && (
        <div id="address-error" role="alert" style={{ padding: '6px 12px', fontSize: 'var(--text-sm)', color: 'var(--color-red)', borderBottom: '1px solid var(--color-raised)' }}>
          That isn't a web address. Try something like deancimatu.com.
        </div>
      )}

      {/* Page */}
      <div style={{ flex: 1, position: 'relative', background: 'var(--color-bg)' }}>
        {isStart && <StartPage onOpen={open} />}
        {reader && <ReaderView key={attempt} url={url} onOpen={open} />}
        {inFrame && status === 'loading' && (
          <div role="status" aria-label={`Loading ${hostOf(url)}`} style={{
            position: 'absolute', top: 0, left: 0, height: 2, width: '60%', zIndex: 1,
            background: 'var(--color-blue)',
          }} />
        )}
        {inFrame && showFrame && (
          <iframe
            key={attempt}
            src={url}
            title={hostOf(url)}
            onLoad={() => setLoaded(attempt)}
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
            style={{ border: 0, width: '100%', height: '100%', display: 'block', background: 'var(--color-bg)' }}
          />
        )}
        {inFrame && !showFrame && (
          <Fallback
            host={hostOf(url)} url={url} reason={status}
            onRetry={() => setReloadKey(k => k + 1)}
            onTryHere={() => setForced(f => [...f, url])}
          />
        )}
      </div>
    </div>
  )
}

function Fallback({ host, url, reason, onRetry, onTryHere }: {
  host: string; url: string; reason: Status; onRetry: () => void; onTryHere: () => void
}) {
  return (
    <div style={{
      height: '100%', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '12px',
      padding: '24px', textAlign: 'center', fontFamily: 'var(--font-ui)',
    }}>
      <span style={{ color: 'var(--color-muted)' }}><Icon name="browser" size={48} /></span>
      <h2 style={{ margin: 0, fontSize: 'var(--text-xl)', color: 'var(--color-text)', fontWeight: 600 }}>
        {reason === 'blocked' ? `${host} opens in a new tab` : `${host} is taking too long`}
      </h2>
      <p style={{ margin: 0, maxWidth: '42ch', fontSize: 'var(--text-md)', color: 'var(--color-muted)', lineHeight: 1.5 }}>
        {reason === 'blocked'
          ? 'Most sites don\'t allow other sites to show them inside a window, so this one opens in a tab of its own.'
          : 'The page hasn\'t loaded. It may block being shown inside a window, or it may be offline.'}
      </p>
      <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="hv-bg"
          style={{
            '--bg': 'var(--color-blue)', '--bg-hover': 'color-mix(in srgb, var(--color-blue), var(--color-text) 15%)',
            color: 'var(--color-bg)', fontWeight: 600, fontSize: 'var(--text-md)',
            padding: '8px 14px', borderRadius: 'var(--radius-control)', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}
        >
          <Icon name="external" /> Open in new tab
        </a>
        {reason === 'blocked' && (
          <button
            type="button"
            onClick={onTryHere}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
              border: '1px solid var(--color-raised)',
              color: 'var(--color-text)', fontSize: 'var(--text-md)',
              padding: '8px 14px', borderRadius: 'var(--radius-control)',
            }}
          >
            Try showing it here
          </button>
        )}
        {reason === 'timeout' && (
          <button
            type="button"
            onClick={onRetry}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'var(--color-raised)', '--bg-hover': 'var(--color-surface)',
              border: '1px solid var(--color-raised)',
              color: 'var(--color-text)', fontSize: 'var(--text-md)',
              padding: '8px 14px', borderRadius: 'var(--radius-control)',
            }}
          >
            Try again
          </button>
        )}
      </div>
    </div>
  )
}

function ToolButton({ label, icon, disabled = false, onClick }: {
  label: string; icon: string; disabled?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="btn-reset hv-bg hv-press"
      style={{
        '--bg': 'transparent', '--bg-hover': disabled ? 'transparent' : 'var(--color-raised)',
        width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 'var(--radius-control)',
        color: disabled ? 'color-mix(in srgb, var(--color-muted) 50%, transparent)' : 'var(--color-text)',
        cursor: disabled ? 'default' : 'pointer',
      }}
    >
      <Icon name={icon} />
    </button>
  )
}
