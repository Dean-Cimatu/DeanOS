import { Icon } from '../os/Icon'

const PLAYLIST_ID = '4fMX7KmDwz6UhXdCBJXoUK'
const PLAYLIST_URL = `https://open.spotify.com/playlist/${PLAYLIST_ID}`

export default function MusicPlayer() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100%', height: '100%',
      backgroundColor: 'var(--color-bg)',
    }}>

      {/* Toolbar: the title bar already says Music, so just the way out to Spotify */}
      <div style={{
        flexShrink: 0, height: 40, fontFamily: 'var(--font-chrome)',
        borderBottom: '1px solid var(--color-raised)', background: 'var(--color-surface)',
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 8px',
      }}>
        <a className="hv-bg hv-fg"
          href={PLAYLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
            '--fg': 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
            display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px',
            borderRadius: 'var(--radius-control)', fontSize: 'var(--text-sm)', textDecoration: 'none',
          }}
        >
          Open in Spotify <Icon name="external" />
        </a>
      </div>

      {/* ── Spotify embed fills the rest ── */}
      <div style={{
        flex: 1, overflow: 'hidden',
        // Slight inset glow to frame the embed
        background: 'var(--color-bg)',
      }}>
        <iframe
          title="Spotify playlist"
          src={`https://open.spotify.com/embed/playlist/${PLAYLIST_ID}?utm_source=generator&theme=0`}
          width="100%"
          height="100%"
          frameBorder={0}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          style={{ display: 'block', borderRadius: 0 }}
        />
      </div>
    </div>
  )
}
