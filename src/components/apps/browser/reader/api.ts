import { useEffect, useState } from 'react'

/**
 * Fetching and text helpers for the reader views. Most sites refuse to be shown in a
 * frame, but a few have open APIs (CORS allows any origin), so the Browser
 * fetches their content and draws the page itself.
 */

// ── Fetching ───────────────────────────────────────────────────────────────

export type ErrorKind = 'offline' | 'rate' | 'missing' | 'other'
export class ReaderError extends Error {
  kind: ErrorKind
  constructor(kind: ErrorKind) { super(kind); this.kind = kind }
}

// Responses are kept for the session, so Back and Forward are instant and
// GitHub's 60 requests an hour for visitors last. Reload clears them.
const cache = new Map<string, Promise<unknown>>()
export const clearReaderCache = () => cache.clear()

async function request(url: string, headers: Record<string, string>) {
  let res: Response
  try { res = await fetch(url, { headers }) } catch { throw new ReaderError('offline') }
  if ((res.status === 403 || res.status === 429) && res.headers.get('x-ratelimit-remaining') === '0') throw new ReaderError('rate')
  if (res.status === 404) throw new ReaderError('missing')
  if (!res.ok) throw new ReaderError('other')
  return res
}

function cached<T>(key: string, make: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) {
    const p = make()
    p.catch(() => cache.delete(key))   // failures may be retried
    cache.set(key, p)
  }
  return cache.get(key) as Promise<T>
}

export const getJson = <T,>(url: string, headers: Record<string, string> = {}) =>
  cached<T>(url, async () => (await request(url, headers)).json())

export const getText = (url: string, headers: Record<string, string> = {}) =>
  cached<string>('text:' + url, async () => (await request(url, headers)).text())

/**
 * Load something for a key (usually the page URL). `load` must be a stable
 * function (defined outside the component), so the request only reruns
 * when the key changes.
 */
export function useLoad<T>(key: string, load: (key: string) => Promise<T>) {
  const [state, setState] = useState<{ key: string; data?: T; error?: ReaderError }>({ key: '' })
  useEffect(() => {
    let live = true
    load(key).then(
      data => { if (live) setState({ key, data }) },
      error => { if (live) setState({ key, error: error instanceof ReaderError ? error : new ReaderError('other') }) },
    )
    return () => { live = false }
  }, [key, load])
  return state.key === key ? state : { key, data: undefined, error: undefined }
}

// ── Text ───────────────────────────────────────────────────────────────────

/** Plain text from an HTML fragment. DOMParser never runs scripts. */
export const textOf = (html: string) =>
  new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
/** "3 hours ago" from a date */
export function ago(date: Date): string {
  const s = (date.getTime() - Date.now()) / 1000
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]
  for (const [unit, size] of steps) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit)
  return 'just now'
}

/** Only http(s) links are followed; anything else (javascript:, data:) is dropped */
export function safeHref(href: string | null | undefined, base?: string): string | null {
  if (!href) return null
  try {
    const u = new URL(href, base)
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null
  } catch { return null }
}

export type Open = (url: string) => void
