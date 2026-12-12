import { useState, type ReactNode } from 'react'
import type { ReaderError, Open } from './api'

/** Page parts shared by the reader views */

// ── Page parts ─────────────────────────────────────────────────────────────

/**
 * A link that navigates inside the Browser. It is a real <a>, so Tab,
 * screen readers and "open in new tab" (middle click) work as usual.
 */
export function Link({ href, onOpen, children, muted = false }: { href: string; onOpen: Open; children: ReactNode; muted?: boolean }) {
  return (
    <a
      href={href}
      onClick={e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault(); onOpen(href)
      }}
      className="hv-fg"
      style={{
        '--fg': muted ? 'var(--color-muted)' : 'var(--color-blue)', '--fg-hover': 'var(--color-text)',
        textDecoration: muted ? 'none' : 'underline', textUnderlineOffset: 2,
      }}
    >
      {children}
    </a>
  )
}

/** The scrolling page, a readable column, and the site's name on top */
export function ReaderPage({ site, children }: { site: string; children: ReactNode }) {
  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
      <article
        aria-label={site}
        style={{ maxWidth: '72ch', margin: '0 auto', padding: '20px 24px 48px', fontFamily: 'var(--font-ui)', fontSize: 'var(--text-md)', lineHeight: 1.6 }}
      >
        {children}
      </article>
    </div>
  )
}

/** Small grey line of details: author, time, counts */
export function Meta({ children }: { children: ReactNode }) {
  return <div style={{ fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>{children}</div>
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 style={{ margin: '4px 0 8px', fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-2xl)', fontWeight: 600, lineHeight: 1.25 }}>{children}</h1>
}

export function Loading({ what }: { what: string }) {
  return <div role="status" style={{ padding: '24px 0', color: 'var(--color-muted)', fontFamily: 'var(--font-chrome)' }}>Loading {what}…</div>
}

/** What went wrong, and the way out: the real page in a new tab */
export function Failed({ error, site, url }: { error: ReaderError; site: string; url: string }) {
  const message = {
    offline: `Couldn't reach ${site}. Check the connection and press reload.`,
    rate: `${site} only allows visitors a limited number of requests an hour, and they're used up. Try again later.`,
    missing: `${site} has no page at this address.`,
    other: `${site} sent back an error. Press reload to try again.`,
  }[error.kind]
  return (
    <div role="alert" style={{ padding: '24px 0' }}>
      <p style={{ margin: '0 0 12px' }}>{message}</p>
      <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-blue)' }}>Open the real page in a new tab</a>
    </div>
  )
}

/** A search box that submits to a URL */
export function SearchBox({ label, initial = '', onSearch }: { label: string; initial?: string; onSearch: (q: string) => void }) {
  const [q, setQ] = useState(initial)
  return (
    <form
      role="search"
      className="field"
      onSubmit={e => { e.preventDefault(); if (q.trim()) onSearch(q.trim()) }}
      style={{
        display: 'flex', alignItems: 'center', margin: '8px 0 20px',
        background: 'var(--color-surface)', border: '1px solid var(--color-raised)',
        borderRadius: 'var(--radius-control)', padding: '6px 12px',
      }}
    >
      <input
        value={q}
        onChange={e => setQ(e.target.value)}
        aria-label={label}
        placeholder={label}
        style={{ flex: 1, minWidth: 0, background: 'none', border: 'none', color: 'var(--color-text)', font: 'inherit' }}
      />
    </form>
  )
}
