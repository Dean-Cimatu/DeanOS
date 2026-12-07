import { THEMES, useSettingsStore } from '../../store/settingsStore'

/**
 * Pick a theme. Each card carries its own data-theme attribute, so it shows
 * that theme's real colours even while another theme is active.
 */
export function ThemePicker() {
  const theme = useSettingsStore(s => s.theme)
  const setTheme = useSettingsStore(s => s.setTheme)
  return (
    <div role="radiogroup" aria-label="Theme" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      {THEMES.map(t => {
        const active = t.id === theme
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            data-theme={t.id}
            onClick={() => setTheme(t.id)}
            className="btn-reset"
            style={{
              width: 132, borderRadius: 'var(--radius-window)', overflow: 'hidden',
              border: `2px solid ${active ? 'var(--color-blue)' : 'var(--color-raised)'}`,
              background: 'var(--color-surface)', textAlign: 'left',
            }}
          >
            {/* A tiny desktop: the theme's wallpaper ramp and four icon tiles */}
            <div style={{
              height: 72, position: 'relative',
              background: 'linear-gradient(180deg, var(--wall-0), var(--wall-1) 35%, var(--wall-2) 65%, var(--wall-3) 88%, var(--wall-4))',
            }}>
              <div style={{ position: 'absolute', left: 8, top: 8, display: 'grid', gridTemplateColumns: 'repeat(2, 14px)', gap: 5 }}>
                {['a', 'b', 'd', 'e'].map(k => (
                  <span key={k} style={{ width: 14, height: 14, borderRadius: 2, background: `var(--tile-${k})` }} />
                ))}
              </div>
            </div>
            <div style={{ padding: '6px 10px', fontSize: 'var(--text-sm)', color: 'var(--color-text)', fontWeight: active ? 700 : 400 }}>
              {t.label}
            </div>
          </button>
        )
      })}
    </div>
  )
}
