import { useEffect, useRef, useState } from 'react'
import { AppIcon } from '../../components/os/AppIcon'

interface MobileExternalAppProps {
  iconId: string
  label: string
  url: string
  buttonLabel?: string
  hint?: string
}

export const MobileExternalApp = ({
  iconId,
  label,
  url,
  buttonLabel = `Open ${label}`,
  hint,
}: MobileExternalAppProps) => {
  const [opened, setOpened] = useState(false)
  const didAutoOpen = useRef(false)

  // Auto-open once on mount; browsers may block it — button is the fallback
  useEffect(() => {
    if (didAutoOpen.current) return
    didAutoOpen.current = true
    const t = setTimeout(() => {
      window.open(url, '_blank', 'noopener,noreferrer')
      setOpened(true)
    }, 300)
    return () => clearTimeout(t)
  }, [url])

  const open = () => {
    window.open(url, '_blank', 'noopener,noreferrer')
    setOpened(true)
  }

  return (
    <div style={{
      height: '100%',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: 24,
      background: 'var(--color-bg)',
      padding: 32,
    }}>
      <AppIcon iconId={iconId} size={72} />

      <div style={{ textAlign: 'center' }}>
        <p style={{
          color: 'var(--color-text)', fontSize: 'var(--text-xl)', fontWeight: 700,
          fontFamily: 'var(--font-ui)',
          margin: '0 0 6px',
        }}>
          {label}
        </p>
        {hint && (
          <p style={{
            color: 'var(--color-muted)', fontSize: 'var(--text-base)',
            fontFamily: 'var(--font-ui)',
            margin: 0,
          }}>
            {hint}
          </p>
        )}
      </div>

      <button
        onPointerUp={open}
        style={{
          background: 'linear-gradient(135deg, color-mix(in srgb, var(--color-blue) 13%, transparent), color-mix(in srgb, var(--color-blue) 7%, transparent))',
          border: '1px solid color-mix(in srgb, var(--color-blue) 33%, transparent)',
          borderRadius: 'var(--radius-window)',
          color: 'var(--color-blue)',
          fontSize: 'var(--text-lg)', fontWeight: 600,
          fontFamily: 'var(--font-ui)',
          padding: '14px 32px',
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
          transition: 'opacity var(--duration-fast)',
        }}
      >
        {opened ? `↗ Reopen ${label}` : `↗ ${buttonLabel}`}
      </button>

      {opened && (
        <p style={{
          color: 'var(--color-muted)', fontSize: 'var(--text-sm)',
          fontFamily: 'var(--font-ui)',
          margin: 0,
          textAlign: 'center',
        }}>
          Opened in your browser
        </p>
      )}
    </div>
  )
}
