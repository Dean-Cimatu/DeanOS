import Terminal from '../../components/Terminal'

export const MobileTerminalWrapper = () => (
  <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <div style={{
      padding: '6px 12px',
      background: 'var(--color-bg)',
      borderBottom: '1px solid var(--color-raised)',
      flexShrink: 0,
    }}>
      <span style={{
        color: 'var(--color-muted)', fontSize: 'var(--text-sm)',
        fontFamily: 'var(--font-mono)',
      }}>
        Tap the input field to open keyboard
      </span>
    </div>
    <div style={{ flex: 1, overflow: 'hidden' }}>
      <Terminal />
    </div>
  </div>
)
