import { SHORTCUTS } from '../../lib/shortcuts'

// Lists every keyboard shortcut, from the same list the key handler uses
export default function HelpApp() {
  return (
    // Focusable so keyboard users can scroll the list; it has no links or buttons
    <div tabIndex={0} role="region" aria-label="Keyboard shortcuts" style={{ height: '100%', overflowY: 'auto', padding: '20px 24px', background: 'var(--color-surface)', fontFamily: 'var(--font-ui)' }}>
      <p style={{ margin: '0 0 16px', fontSize: 'var(--text-md)', color: 'var(--color-muted)' }}>
        Shortcuts don't fire while you're typing in a text field.
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-md)' }}>
        <thead>
          <tr>
            <th scope="col" style={th}>Keys</th>
            <th scope="col" style={th}>What it does</th>
          </tr>
        </thead>
        <tbody>
          {SHORTCUTS.map(s => (
            <tr key={s.action} style={{ borderTop: '1px solid var(--color-raised)' }}>
              <td style={{ ...td, whiteSpace: 'nowrap' }}>
                {s.keys.map((k, i) => (
                  <span key={k}>
                    {i > 0 && <span style={{ color: 'var(--color-muted)' }}> or </span>}
                    <kbd style={kbd}>{k}</kbd>
                  </span>
                ))}
              </td>
              <td style={td}>
                {s.action}
                {s.note && <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: 2 }}>{s.note}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const th: React.CSSProperties = { textAlign: 'left', padding: '6px 8px', fontSize: 'var(--text-sm)', color: 'var(--color-muted)', fontWeight: 600 }
const td: React.CSSProperties = { padding: '10px 8px', color: 'var(--color-text)', verticalAlign: 'top' }
const kbd: React.CSSProperties = {
  fontFamily: 'var(--font-ui)', fontSize: 'var(--text-sm)',
  background: 'var(--color-raised)', color: 'var(--color-text)',
  padding: '2px 6px', borderRadius: 'var(--radius-control)',
  boxShadow: 'inset 0 -1px 0 var(--color-bg)',
}
