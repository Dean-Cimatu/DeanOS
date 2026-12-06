import { useState } from 'react'

interface Photo {
  id: string
  title: string
  subtitle: string
  date: string
  gradient: string
  tags: string[]
}

const PHOTOS: Photo[] = [
  {
    id: 'fs-trackday',
    title: 'Formula Student Track Day',
    subtitle: 'MDX Racing — out on track testing the car',
    date: 'Jul 2025',
    gradient: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-raised) 50%, var(--color-yellow) 100%)',
    tags: ['Motorsport', 'MDX Racing', 'Testing'],
  },
  {
    id: 'fs-workshop',
    title: 'Formula Student Workshop',
    subtitle: 'Computer vision sprint — YOLO cone detection integration',
    date: 'May 2025',
    gradient: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-raised) 40%, var(--color-red) 100%)',
    tags: ['Engineering', 'Motorsport', 'AI'],
  },
  {
    id: 'mdx-hackathon',
    title: 'MDX Hackathon',
    subtitle: '24-hour build at Middlesex — StudyBuddy built here',
    date: 'Mar 2026',
    gradient: 'linear-gradient(135deg, var(--color-bg) 0%, var(--color-blue) 50%, var(--color-blue) 100%)',
    tags: ['Hackathon', 'React', 'Claude API'],
  },
  {
    id: 'carhire',
    title: 'Car Hire System Launch',
    subtitle: 'Shipped the full-stack car hire platform — C#, ASP.NET, Azure',
    date: 'Apr 2026',
    gradient: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-raised) 50%, var(--color-raised) 100%)',
    tags: ['Full-stack', 'Solo', 'Live'],
  }
]

export default function PhotoViewer() {
  const [selected, setSelected] = useState<Photo | null>(null)

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      width: '100%', height: '100%',
      backgroundColor: 'var(--color-bg)', fontFamily: 'var(--font-ui)',
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 20px', borderBottom: '1px solid var(--color-raised)',
        backgroundColor: 'var(--color-surface)', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ color: 'var(--color-text)', fontSize: 'var(--text-md)', fontWeight: 600 }}>Photos</span>
        <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)' }}>{PHOTOS.length} photos</span>
      </div>

      {selected ? (
        /* ── Light box ── */
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '24px', gap: '20px',
        }}>
          <div style={{
            width: '100%', maxWidth: '520px',
            aspectRatio: '16/9',
            background: selected.gradient,
            borderRadius: 'var(--radius-window)',
            boxShadow: 'var(--shadow-window)',
            display: 'flex', alignItems: 'flex-end',
            padding: '20px',
          }}>
            <div style={{
              background: 'color-mix(in srgb, var(--color-shadow) 50%, transparent)',
              backdropFilter: 'blur(8px)',
              borderRadius: 'var(--radius-window)',
              padding: '10px 14px',
            }}>
              <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-lg)', fontWeight: 700 }}>{selected.title}</div>
              <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-sm)', marginTop: '2px' }}>{selected.date}</div>
            </div>
          </div>

          <div style={{ maxWidth: '520px', width: '100%' }}>
            <p style={{ color: 'var(--color-text)', fontSize: 'var(--text-md)', margin: '0 0 12px', lineHeight: 1.6 }}>
              {selected.subtitle}
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {selected.tags.map(tag => (
                <span key={tag} style={{
                  fontSize: 'var(--text-xs)', padding: '3px 10px', borderRadius: 'var(--radius-window)',
                  backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', color: 'var(--color-muted)',
                }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <button
            onClick={() => setSelected(null)}
            style={{
              padding: '8px 20px', borderRadius: 'var(--radius-window)', border: '1px solid var(--color-raised)',
              background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: 'var(--text-base)',
              cursor: 'pointer', fontFamily: 'var(--font-ui)',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-blue)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--color-raised)')}
          >
            ← Back to gallery
          </button>
        </div>
      ) : (
        /* ── Grid ── */
        <div style={{
          flex: 1, overflowY: 'auto',
          padding: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '16px',
          alignContent: 'start',
        }}>
          {PHOTOS.map(photo => (
            <div
              key={photo.id}
              onClick={() => setSelected(photo)}
              style={{
                borderRadius: 'var(--radius-window)', overflow: 'hidden', cursor: 'pointer',
                border: '1px solid var(--color-raised)',
                transition: 'transform var(--duration-fast), box-shadow var(--duration-fast), border-color var(--duration-fast)',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLElement
                el.style.transform = 'translateY(-2px)'
                el.style.boxShadow = '0 12px 32px color-mix(in srgb, var(--color-shadow) 50%, transparent)'
                el.style.borderColor = 'var(--color-raised)'
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLElement
                el.style.transform = 'none'
                el.style.boxShadow = 'none'
                el.style.borderColor = 'var(--color-raised)'
              }}
            >
              {/* Thumbnail */}
              <div style={{
                height: '130px',
                background: photo.gradient,
                position: 'relative',
              }}>
                <div style={{
                  position: 'absolute', bottom: '8px', left: '10px',
                  fontSize: 'var(--text-xs)', color: 'color-mix(in srgb, var(--color-text) 60%, transparent)',
                  background: 'color-mix(in srgb, var(--color-shadow) 45%, transparent)', borderRadius: 'var(--radius-control)',
                  padding: '2px 6px',
                }}>
                  {photo.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
