/**
 * Which pages the Browser can draw itself. Wikipedia, Hacker News and
 * GitHub have open APIs; any other URL goes in a frame or gets the
 * "open in new tab" card.
 */

export type WikipediaRoute = { kind: 'home' } | { kind: 'search'; q: string } | { kind: 'article'; title: string }

export function wikipediaRoute(u: URL): WikipediaRoute | null {
  if (u.hostname !== 'en.wikipedia.org' && u.hostname !== 'en.m.wikipedia.org') return null
  const search = u.searchParams.get('search')
  if (search) return { kind: 'search', q: search }
  if (u.pathname === '/' || u.pathname === '/wiki/Main_Page') return { kind: 'home' }
  const m = /^\/wiki\/(.+)$/.exec(u.pathname)
  if (!m) return null
  let title: string
  try { title = decodeURIComponent(m[1]).replace(/_/g, ' ') } catch { return null }  // malformed %-escapes
  // Special, talk and other non-article pages aren't drawn
  return /^(Special|Talk|User|Wikipedia|File|Template|Help|Category|Portal):/.test(title) ? null : { kind: 'article', title }
}

export type HackerNewsRoute = { kind: 'list'; feed: 'top' | 'new' } | { kind: 'item'; id: number }

export function hackerNewsRoute(u: URL): HackerNewsRoute | null {
  if (u.hostname !== 'news.ycombinator.com') return null
  if (u.pathname === '/' || u.pathname === '/news') return { kind: 'list', feed: 'top' }
  if (u.pathname === '/newest') return { kind: 'list', feed: 'new' }
  const id = Number(u.searchParams.get('id'))
  return u.pathname === '/item' && id > 0 ? { kind: 'item', id } : null
}

// First path segments that are GitHub pages, not users
const RESERVED = new Set(['features', 'pricing', 'login', 'signup', 'explore', 'topics', 'trending', 'settings', 'marketplace', 'orgs', 'about', 'search', 'notifications', 'pulls', 'issues', 'sponsors', 'enterprise', 'collections', 'events', 'security', 'site'])

export type GitHubRoute = { kind: 'user'; user: string } | { kind: 'repo'; user: string; repo: string }

export function gitHubRoute(u: URL): GitHubRoute | null {
  if (u.hostname !== 'github.com' && u.hostname !== 'www.github.com') return null
  const [user, repo, ...rest] = u.pathname.split('/').filter(Boolean)
  if (!user || RESERVED.has(user.toLowerCase())) return null
  if (!repo) return { kind: 'user', user }
  // Files, issues and the like aren't drawn; only the repository's front page
  return rest.length ? null : { kind: 'repo', user, repo: repo.replace(/\.git$/, '') }
}

export type ReaderSite = 'Wikipedia' | 'Hacker News' | 'GitHub'

/** The site whose reader view draws this URL, or null */
export function readerFor(url: string): ReaderSite | null {
  let u: URL
  try { u = new URL(url) } catch { return null }
  if (wikipediaRoute(u)) return 'Wikipedia'
  if (hackerNewsRoute(u)) return 'Hacker News'
  if (gitHubRoute(u)) return 'GitHub'
  return null
}
