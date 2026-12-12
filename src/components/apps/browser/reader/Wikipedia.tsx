import { ReaderPage, H1, Meta, Link, Loading, Failed, SearchBox } from './ui'
import { getJson, useLoad, textOf, ReaderError, type Open } from './api'
import { wikipediaRoute } from './routes'

/**
 * Wikipedia, drawn from its public API (api.php with origin=*). Articles
 * come as plain text (the TextExtracts extension), so no outside HTML is
 * ever put on the page.
 */

const API = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&'
const SITE = 'Wikipedia'
const articleUrl = (title: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`
const searchUrl = (q: string) => `https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}`



export default function Wikipedia({ url, onOpen }: { url: string; onOpen: Open }) {
  const route = wikipediaRoute(new URL(url))!
  return (
    <ReaderPage site={SITE}>
      {route.kind === 'home' && <Home onOpen={onOpen} />}
      {route.kind === 'search' && <Search key={route.q} q={route.q} url={url} onOpen={onOpen} />}
      {route.kind === 'article' && <Article title={route.title} url={url} onOpen={onOpen} />}
    </ReaderPage>
  )
}

function Home({ onOpen }: { onOpen: Open }) {
  const random = async () => {
    // Not cached: each press should give a new article
    const res = await fetch(API + 'action=query&list=random&rnnamespace=0&rnlimit=1').then(r => r.json()).catch(() => null)
    const title = res?.query?.random?.[0]?.title
    if (title) onOpen(articleUrl(title))
  }
  return (
    <>
      <H1>Wikipedia</H1>
      <Meta>The free encyclopedia, in DeanOS's reader view.</Meta>
      <SearchBox label="Search Wikipedia" onSearch={q => onOpen(searchUrl(q))} />
      <button
        type="button"
        onClick={random}
        className="btn-reset hv-bg"
        style={{
          '--bg': 'var(--color-surface)', '--bg-hover': 'var(--color-raised)',
          border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-control)',
          padding: '6px 12px', color: 'var(--color-text)', font: 'inherit',
        }}
      >
        Random article
      </button>
    </>
  )
}

// ── Search ─────────────────────────────────────────────────────────────────

type Hit = { title: string; snippet: string; wordcount: number }
const loadSearch = (q: string) =>
  getJson<{ query?: { search: Hit[] } }>(API + `action=query&list=search&srlimit=20&srsearch=${encodeURIComponent(q)}`)
    .then(r => r.query?.search ?? [])

function Search({ q, url, onOpen }: { q: string; url: string; onOpen: Open }) {
  const { data, error } = useLoad(q, loadSearch)
  return (
    <>
      <H1>Search results</H1>
      <SearchBox label="Search Wikipedia" initial={q} onSearch={next => onOpen(searchUrl(next))} />
      {error ? <Failed error={error} site={SITE} url={url} />
        : !data ? <Loading what="results" />
        : data.length === 0 ? <p>No articles match "{q}".</p>
        : (
          <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 16 }}>
            {data.map(hit => (
              <li key={hit.title}>
                <Link href={articleUrl(hit.title)} onOpen={onOpen}>{hit.title}</Link>
                <div style={{ fontSize: 'var(--text-sm)' }}>{textOf(hit.snippet)}…</div>
                <Meta>{hit.wordcount.toLocaleString()} words</Meta>
              </li>
            ))}
          </ol>
        )}
    </>
  )
}

// ── Article ────────────────────────────────────────────────────────────────

type Page = { title: string; missing?: boolean; extract?: string; thumbnail?: { source: string; width: number; height: number } }
const loadArticle = (title: string) =>
  getJson<{ query: { pages: Page[] } }>(API + `action=query&prop=extracts|pageimages&explaintext=1&exsectionformat=wiki&piprop=thumbnail&pithumbsize=480&redirects=1&titles=${encodeURIComponent(title)}`)
    .then(r => {
      const page = r.query.pages[0]
      if (!page || page.missing) throw new ReaderError('missing')
      return page
    })

/** Split the plain-text extract into sections; "== Heading ==" marks each one */
function sections(extract: string) {
  const out: { heading?: string; level: number; paras: string[] }[] = [{ level: 1, paras: [] }]
  for (const line of extract.split('\n')) {
    const h = /^(={2,})\s*(.+?)\s*\1$/.exec(line.trim())
    if (h) out.push({ heading: h[2], level: h[1].length, paras: [] })
    else if (line.trim()) out[out.length - 1].paras.push(line.trim())
  }
  // "References", "External links" and the like come through empty
  // Keep a heading if it has text, or if it heads a subsection that does
  return out.filter((s, i) => s.paras.length > 0 || (out[i + 1]?.level > s.level && out[i + 1].paras.length > 0))
}

function Article({ title, url, onOpen }: { title: string; url: string; onOpen: Open }) {
  const { data, error } = useLoad(title, loadArticle)
  if (error) {
    return error.kind === 'missing'
      ? <><H1>{title}</H1><p>Wikipedia has no article with this exact name.</p><Link href={searchUrl(title)} onOpen={onOpen}>Search for "{title}"</Link></>
      : <Failed error={error} site={SITE} url={url} />
  }
  if (!data) return <Loading what="the article" />
  return (
    <>
      <Meta>From Wikipedia, the free encyclopedia</Meta>
      <H1>{data.title}</H1>
      {data.thumbnail && (
        <img
          src={data.thumbnail.source}
          alt=""
          width={data.thumbnail.width}
          height={data.thumbnail.height}
          style={{ float: 'right', maxWidth: '45%', height: 'auto', margin: '4px 0 12px 16px', borderRadius: 'var(--radius-control)' }}
        />
      )}
      {sections(data.extract ?? '').map((s, i) => (
        <section key={i}>
          {s.heading && (s.level === 2
            ? <h2 style={{ fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-xl)', fontWeight: 600, margin: '24px 0 4px', borderBottom: '1px solid var(--color-raised)', paddingBottom: 4 }}>{s.heading}</h2>
            : <h3 style={{ fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-lg)', fontWeight: 600, margin: '16px 0 4px' }}>{s.heading}</h3>)}
          {s.paras.map((p, j) => <p key={j} style={{ margin: '0 0 12px' }}>{p}</p>)}
        </section>
      ))}
      <div style={{ clear: 'both', marginTop: 24, paddingTop: 12, borderTop: '1px solid var(--color-raised)' }}>
        <Meta>
          Text from <a href={url} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>Wikipedia</a>, available
          under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>CC BY-SA 4.0</a>.
          Links, tables and most images are left out in reader view.
        </Meta>
      </div>
    </>
  )
}
