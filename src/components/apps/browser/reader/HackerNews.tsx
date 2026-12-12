import { useState, type ReactNode } from 'react'
import { ReaderPage, H1, Meta, Link, Loading, Failed } from './ui'
import { getJson, useLoad, ago, safeHref, ReaderError, type Open } from './api'
import { hackerNewsRoute } from './routes'

/**
 * Hacker News, drawn from its public Firebase API. Stories and comments
 * are fetched item by item; comment replies load when asked for.
 */

const API = 'https://hacker-news.firebaseio.com/v0/'
const SITE = 'Hacker News'
const HN = 'https://news.ycombinator.com/'
const itemUrl = (id: number) => `${HN}item?id=${id}`

type Item = {
  id: number; type: string; by?: string; time: number; title?: string; url?: string; text?: string
  score?: number; descendants?: number; kids?: number[]; deleted?: boolean; dead?: boolean
}
const getItem = (id: number) => getJson<Item | null>(`${API}item/${id}.json`)



export default function HackerNews({ url, onOpen }: { url: string; onOpen: Open }) {
  const route = hackerNewsRoute(new URL(url))!
  return (
    <ReaderPage site={SITE}>
      <nav aria-label="Hacker News" style={{ display: 'flex', gap: 16, alignItems: 'baseline', fontFamily: 'var(--font-chrome)', marginBottom: 8 }}>
        <strong>Hacker News</strong>
        <Link href={`${HN}news`} onOpen={onOpen} muted={!(route.kind === 'list' && route.feed === 'top')}>top</Link>
        <Link href={`${HN}newest`} onOpen={onOpen} muted={!(route.kind === 'list' && route.feed === 'new')}>new</Link>
      </nav>
      {route.kind === 'list'
        ? <List feed={route.feed} url={url} onOpen={onOpen} />
        : <Story id={route.id} url={url} onOpen={onOpen} />}
    </ReaderPage>
  )
}

// ── Front page ─────────────────────────────────────────────────────────────

// The first 30 stories, like the real front page
const loadFeed = async (feed: string) => {
  const ids = await getJson<number[]>(`${API}${feed === 'new' ? 'newstories' : 'topstories'}.json`)
  const items = await Promise.all(ids.slice(0, 30).map(getItem))
  return items.filter((i): i is Item => !!i && !i.deleted && !i.dead)
}

function List({ feed, url, onOpen }: { feed: string; url: string; onOpen: Open }) {
  const { data, error } = useLoad(feed, loadFeed)
  if (error) return <Failed error={error} site={SITE} url={url} />
  if (!data) return <Loading what="stories" />
  return (
    <ol style={{ margin: 0, paddingLeft: '2.5em', display: 'grid', gap: 10 }}>
      {data.map(s => <li key={s.id} style={{ color: 'var(--color-muted)' }}><StoryLine story={s} onOpen={onOpen} /></li>)}
    </ol>
  )
}

/** A story's link and details. On the story's own page the title is the
 *  heading above, so the link shows the site instead. */
function StoryLine({ story, onOpen, titled = true }: { story: Item; onOpen: Open; titled?: boolean }) {
  const link = safeHref(story.url) ?? itemUrl(story.id)
  const host = story.url ? safeHref(story.url) && new URL(story.url).hostname.replace(/^www\./, '') : null
  return (
    <div>
      {titled
        ? <span style={{ color: 'var(--color-text)' }}><Link href={link} onOpen={onOpen}>{story.title}</Link></span>
        : host && <Link href={link} onOpen={onOpen}>{host}</Link>}
      {titled && host && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}> ({host})</span>}
      <Meta>
        {story.score ?? 0} points by {story.by} {ago(new Date(story.time * 1000))}{' | '}
        <Link href={itemUrl(story.id)} onOpen={onOpen} muted>{story.descendants ?? 0} comments</Link>
      </Meta>
    </div>
  )
}

// ── Story and comments ─────────────────────────────────────────────────────

const loadStory = async (id: string) => {
  const story = await getItem(Number(id))
  if (!story) throw new ReaderError('missing')
  return story
}

function Story({ id, url, onOpen }: { id: number; url: string; onOpen: Open }) {
  const { data, error } = useLoad(String(id), loadStory)
  if (error) return <Failed error={error} site={SITE} url={url} />
  if (!data) return <Loading what="the story" />
  // A link to a comment opens the comment on its own, like the real site
  const isComment = data.type === 'comment'
  return (
    <>
      {isComment
        ? <Comment item={data} onOpen={onOpen} open />
        : <>
          <H1>{data.title}</H1>
          <StoryLine story={data} onOpen={onOpen} titled={false} />
          {data.text && <div style={{ marginTop: 12 }}><HnText html={data.text} onOpen={onOpen} /></div>}
          <h2 style={{ fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-lg)', margin: '24px 0 8px' }}>Comments</h2>
          <Replies ids={data.kids ?? []} onOpen={onOpen} />
        </>}
    </>
  )
}

const loadMany = (key: string) => Promise.all(key.split(',').filter(Boolean).map(n => getItem(Number(n))))

function Replies({ ids, onOpen }: { ids: number[]; onOpen: Open }) {
  // 30 at a time keeps the number of requests down on long threads
  const [shown, setShown] = useState(30)
  const { data, error } = useLoad(ids.slice(0, shown).join(','), loadMany)
  if (!ids.length) return <Meta>No comments yet.</Meta>
  if (error) return <Meta>Couldn't load these comments.</Meta>
  if (!data) return <Loading what="comments" />
  return (
    <>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 14 }}>
        {data.filter((c): c is Item => !!c && !c.deleted && !c.dead).map(c => <li key={c.id}><Comment item={c} onOpen={onOpen} /></li>)}
      </ul>
      {ids.length > shown && (
        <MoreButton onClick={() => setShown(n => n + 30)}>Show {Math.min(30, ids.length - shown)} more</MoreButton>
      )}
    </>
  )
}

function Comment({ item, onOpen, open = false }: { item: Item; onOpen: Open; open?: boolean }) {
  const [expanded, setExpanded] = useState(open)
  const replies = item.kids?.length ?? 0
  return (
    <div>
      <Meta>{item.by} <Link href={itemUrl(item.id)} onOpen={onOpen} muted>{ago(new Date(item.time * 1000))}</Link></Meta>
      <HnText html={item.text ?? ''} onOpen={onOpen} />
      {replies > 0 && (
        <div style={{ borderLeft: '2px solid var(--color-raised)', paddingLeft: 14, marginTop: 6 }}>
          {expanded
            ? <Replies ids={item.kids!} onOpen={onOpen} />
            : <MoreButton onClick={() => setExpanded(true)}>{replies} {replies === 1 ? 'reply' : 'replies'}</MoreButton>}
        </div>
      )}
    </div>
  )
}

function MoreButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn-reset hv-fg"
      style={{ '--fg': 'var(--color-blue)', '--fg-hover': 'var(--color-text)', fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-sm)', padding: '2px 0' }}
    >
      {children}
    </button>
  )
}

/**
 * HN text is HTML (paragraphs, links, italics, code). It's parsed into a
 * detached document and rebuilt as React elements, keeping only those
 * tags and only http(s) links, so nothing from outside runs on the page.
 */
function HnText({ html, onOpen }: { html: string; onOpen: Open }) {
  const doc = new DOMParser().parseFromString(`<p>${html}`, 'text/html')
  const build = (node: Node, key: number): ReactNode => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent
    if (node.nodeType !== Node.ELEMENT_NODE) return null
    const el = node as Element
    const kids = [...el.childNodes].map(build)
    switch (el.tagName) {
      case 'P': return <p key={key} style={{ margin: '4px 0', overflowWrap: 'anywhere' }}>{kids}</p>
      case 'I': return <em key={key}>{kids}</em>
      case 'PRE': return <pre key={key} style={{ overflowX: 'auto', background: 'var(--color-surface)', padding: 8, borderRadius: 'var(--radius-control)', fontSize: 'var(--text-sm)' }}>{kids}</pre>
      case 'CODE': return <code key={key} style={{ fontFamily: 'var(--font-mono)' }}>{kids}</code>
      case 'A': {
        const href = safeHref(el.getAttribute('href'))
        return href ? <Link key={key} href={href} onOpen={onOpen}>{kids}</Link> : <span key={key}>{kids}</span>
      }
      default: return <span key={key}>{kids}</span>
    }
  }
  return <div style={{ fontSize: 'var(--text-base)' }}>{[...doc.body.childNodes].map(build)}</div>
}
