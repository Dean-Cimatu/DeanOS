import { AppIcon } from '../os/AppIcon'
interface GameWindowProps {
  title: string
  description: string
  status: 'coming-soon' | 'live'
  iframeSrc?: string
  tags: string[]
}

export default function GameWindow({ title, description, status, iframeSrc, tags }: GameWindowProps) {
  const isLive = status === 'live' && !!iframeSrc

  if (isLive) {
    return (
      <iframe
        src={iframeSrc}
        width="100%"
        height="100%"
        frameBorder="0"
        allowFullScreen
        style={{ display: 'block', border: 'none' }}
        title={title}
      />
    )
  }

  return (
    <div style={{
      width: '100%', height: '100%',
      backgroundColor: 'var(--color-bg)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)',
      padding: '32px',
      textAlign: 'center',
    }}>
      {/* Controller icon */}
      <div style={{ marginBottom: '16px' }}><AppIcon iconId="games" size={64} /></div>

      {/* Title */}
      <div style={{
        fontSize: 'var(--text-xl)', fontWeight: 700,
        color: 'var(--color-text)', marginBottom: '8px',
      }}>
        {title}
      </div>

      {/* Description */}
      <div style={{
        fontSize: 'var(--text-base)', color: 'var(--color-muted)',
        maxWidth: '280px', lineHeight: 1.6, marginBottom: '16px',
      }}>
        {description}
      </div>

      {/* Status badge */}
      <div style={{
        display: 'inline-block',
        backgroundColor: 'var(--color-yellow)', color: 'var(--color-muted)',
        fontSize: 'var(--text-xs)', fontWeight: 700,
        padding: '4px 14px', borderRadius: 'var(--radius-round)',
        letterSpacing: '0.08em',
        marginBottom: '14px',
      }}>
        IN DEVELOPMENT
      </div>

      {/* Tech tags */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
        {tags.map(tag => (
          <span key={tag} style={{
            backgroundColor: 'var(--color-raised)',
            border: '1px solid var(--color-raised)',
            color: 'var(--color-muted)', fontSize: 'var(--text-xs)',
            padding: '2px 8px', borderRadius: 'var(--radius-control)',
          }}>
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}
