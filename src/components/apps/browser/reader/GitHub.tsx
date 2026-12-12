import { ReaderPage, H1, Meta, Link, Loading, Failed } from './ui'
import { getJson, getText, useLoad, ago, ReaderError, type Open } from './api'
import { gitHubRoute } from './routes'
import { Markdown } from './markdown'

/**
 * GitHub profiles and repositories, drawn from GitHub's REST API. Visitors
 * get 60 requests an hour without signing in; responses are cached, and a
 * profile costs two requests, a repository two.
 */

const API = 'https://api.github.com/'
const SITE = 'GitHub'
const HEADERS = { Accept: 'application/vnd.github+json' }



export default function GitHub({ url, onOpen }: { url: string; onOpen: Open }) {
  const route = gitHubRoute(new URL(url))!
  return (
    <ReaderPage site={SITE}>
      {route.kind === 'user'
        ? <User user={route.user} url={url} onOpen={onOpen} />
        : <Repo path={`${route.user}/${route.repo}`} url={url} onOpen={onOpen} />}
    </ReaderPage>
  )
}

const Stat = ({ children }: { children: React.ReactNode }) => <span style={{ marginRight: 14 }}>{children}</span>

// ── Profile ────────────────────────────────────────────────────────────────

type UserInfo = { login: string; name: string | null; bio: string | null; avatar_url: string; followers: number; following: number; public_repos: number; location: string | null; blog: string | null }
type RepoInfo = {
  name: string; full_name: string; description: string | null; language: string | null; stargazers_count: number
  forks_count: number; fork: boolean; updated_at: string; html_url: string; topics?: string[]; homepage: string | null
}

const loadUser = async (user: string) => {
  const [info, repos] = await Promise.all([
    getJson<UserInfo>(`${API}users/${encodeURIComponent(user)}`, HEADERS),
    getJson<RepoInfo[]>(`${API}users/${encodeURIComponent(user)}/repos?sort=updated&per_page=100`, HEADERS),
  ])
  // Own work first, most recently updated first
  return { info, repos: [...repos].sort((a, b) => Number(a.fork) - Number(b.fork)) }
}

function User({ user, url, onOpen }: { user: string; url: string; onOpen: Open }) {
  const { data, error } = useLoad(user, loadUser)
  if (error) return <Failed error={error} site={SITE} url={url} />
  if (!data) return <Loading what="the profile" />
  const { info, repos } = data
  return (
    <>
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
        <img src={info.avatar_url} alt="" width={72} height={72} style={{ borderRadius: '50%', flexShrink: 0 }} />
        <div>
          <H1>{info.name ?? info.login}</H1>
          <Meta>{info.login}{info.location ? `, ${info.location}` : ''}</Meta>
        </div>
      </div>
      {info.bio && <p style={{ margin: '0 0 8px' }}>{info.bio}</p>}
      <Meta>
        <Stat>{info.public_repos} repositories</Stat>
        <Stat>{info.followers} followers</Stat>
        <Stat>{info.following} following</Stat>
      </Meta>
      <h2 style={{ fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-lg)', margin: '24px 0 8px' }}>Repositories</h2>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {repos.map(r => (
          <li key={r.full_name} style={{ padding: '12px 0', borderTop: '1px solid var(--color-raised)' }}>
            <Link href={r.html_url} onOpen={onOpen}>{r.name}</Link>
            {r.fork && <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}> (fork)</span>}
            {r.description && <div style={{ fontSize: 'var(--text-base)', margin: '2px 0' }}>{r.description}</div>}
            <Meta>
              {r.language && <Stat>{r.language}</Stat>}
              {r.stargazers_count > 0 && <Stat>{r.stargazers_count} stars</Stat>}
              <Stat>updated {ago(new Date(r.updated_at))}</Stat>
            </Meta>
          </li>
        ))}
      </ul>
    </>
  )
}

// ── Repository ─────────────────────────────────────────────────────────────

const loadRepo = async (path: string) => {
  const [info, readme] = await Promise.all([
    getJson<RepoInfo>(`${API}repos/${path}`, HEADERS),
    // The raw README, or null if there isn't one
    getText(`${API}repos/${path}/readme`, { Accept: 'application/vnd.github.raw' })
      .catch((e: ReaderError) => { if (e.kind === 'missing') return null; throw e }),
  ])
  return { info, readme }
}

function Repo({ path, url, onOpen }: { path: string; url: string; onOpen: Open }) {
  const { data, error } = useLoad(path, loadRepo)
  if (error) return <Failed error={error} site={SITE} url={url} />
  if (!data) return <Loading what="the repository" />
  const { info, readme } = data
  const owner = info.full_name.split('/')[0]
  return (
    <>
      <Meta><Link href={`https://github.com/${owner}`} onOpen={onOpen} muted>{owner}</Link> /</Meta>
      <H1>{info.name}</H1>
      {info.description && <p style={{ margin: '0 0 8px' }}>{info.description}</p>}
      <Meta>
        {info.language && <Stat>{info.language}</Stat>}
        <Stat>{info.stargazers_count} stars</Stat>
        <Stat>{info.forks_count} forks</Stat>
        <Stat>updated {ago(new Date(info.updated_at))}</Stat>
      </Meta>
      <div style={{ marginTop: 20, paddingTop: 8, borderTop: '1px solid var(--color-raised)' }}>
        {readme
          // Relative links in the README point at files in the repository
          ? <Markdown source={readme} base={`${info.html_url}/blob/HEAD/`} onOpen={onOpen} />
          : <Meta>This repository has no README.</Meta>}
      </div>
    </>
  )
}
