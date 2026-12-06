import { useState } from 'react'
import { useSettingsStore } from '../../store/settingsStore'
import { useSystemStore } from '../../store/systemStore'
import { alpha } from '../../styles/color'
import { PixelIcon } from '../../components/os/PixelIcon'

// Accent choices come from the palette, so each value is a token reference
const ACCENTS = [
  { hex: 'var(--color-blue)', name: 'Blue' },
  { hex: 'var(--color-green)', name: 'Green' },
  { hex: 'var(--color-yellow)', name: 'Yellow' },
  { hex: 'var(--color-red)', name: 'Red' },
]

const WALLPAPERS = [
  { id: 'aurora'  as const, label: 'Aurora',  preview: 'linear-gradient(135deg,var(--color-surface),var(--color-raised) 50%,var(--color-raised))' },
  { id: 'grid'    as const, label: 'Grid',    preview: 'repeating-linear-gradient(0deg,transparent,transparent 9px,var(--color-surface) 9px,var(--color-surface) 10px),repeating-linear-gradient(90deg,transparent,transparent 9px,var(--color-surface) 9px,var(--color-surface) 10px),var(--color-bg)' },
  { id: 'minimal' as const, label: 'Minimal', preview: 'var(--color-bg)' },
]

const FONT_SIZES = [
  { id: 'small'  as const, label: 'S' },
  { id: 'medium' as const, label: 'M' },
  { id: 'large'  as const, label: 'L' },
]

// Shared styles
const groupHeader: React.CSSProperties = {
  fontSize: 'var(--text-xs)', fontWeight: 700,
  color: 'var(--color-muted)',
  textTransform: 'uppercase', letterSpacing: '0.1em',
  fontFamily: 'var(--font-ui)',
  padding: '20px 20px 6px',
}

const group: React.CSSProperties = {
  background: 'var(--color-surface)',
  borderRadius: 'var(--radius-window)',
  border: '1px solid var(--color-raised)',
  margin: '0 16px',
  overflow: 'hidden',
}

const row: React.CSSProperties = {
  display: 'flex', alignItems: 'center',
  padding: '14px 16px', gap: 12,
  borderBottom: '1px solid var(--color-raised)',
}

const lastRow: React.CSSProperties = { ...row, borderBottom: 'none' }

const rowLabel: React.CSSProperties = {
  fontSize: 'var(--text-lg)', color: 'var(--color-text)',
  fontFamily: 'var(--font-ui)',
  flex: 1,
}

const rowSub: React.CSSProperties = {
  fontSize: 'var(--text-sm)', color: 'var(--color-muted)',
  fontFamily: 'var(--font-ui)',
  marginTop: 2,
}

export const MobileSettings = () => {
  const { accentColor, setAccentColor, wallpaper, setWallpaper, fontSize, setFontSize, reset } = useSettingsStore()
  const addNotification = useSystemStore(s => s.addNotification)
  const notify = (type: 'info' | 'success' | 'warning', title: string, message: string) =>
    addNotification({ type, title, message })

  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div style={{
      width: '100%', height: '100%',
      background: 'var(--color-bg)',
      overflowY: 'auto',
      fontFamily: 'var(--font-ui)',
      paddingBottom: 32,
    }}>

      {/* Logo card */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
        padding: '24px 20px',
        margin: '16px 16px 0',
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-window)', border: '1px solid var(--color-raised)',
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 'var(--radius-window)', flexShrink: 0,
          background: 'linear-gradient(135deg,var(--color-blue),var(--color-blue))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-text)',
          fontFamily: 'var(--font-mono)',
        }}>D</div>
        <div>
          <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: accentColor }}>DeanOS</div>
          <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: 2 }}>v2.1.0 · Mobile</div>
        </div>
      </div>

      {/* ── APPEARANCE ── */}
      <div style={groupHeader}>Appearance</div>
      <div style={group}>

        {/* Accent colour */}
        <div style={{ ...row, flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={rowLabel}>Accent Colour</span>
          <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
            {ACCENTS.map(({ hex, name }) => (
              <button
                key={hex}
                title={name}
                onClick={() => { setAccentColor(hex); notify('info', 'Accent updated', `Now using ${name}.`) }}
                style={{
                  width: 34, height: 34, borderRadius: 'var(--radius-round)',
                  background: hex, border: 'none', cursor: 'pointer',
                  boxShadow: accentColor === hex
                    ? `0 0 0 2px var(--color-muted), 0 0 0 4px ${hex}`
                    : '0 0 0 2px color-mix(in srgb, var(--color-text) 8%, transparent)',
                  WebkitTapHighlightColor: 'transparent',
                  transition: 'box-shadow var(--duration-fast)',
                }}
              />
            ))}
          </div>
        </div>

        {/* Font size */}
        <div style={row}>
          <span style={rowLabel}>Text Size</span>
          <div style={{ display: 'flex', borderRadius: 'var(--radius-window)', overflow: 'hidden', border: '1px solid var(--color-raised)' }}>
            {FONT_SIZES.map(({ id, label }, i) => {
              const active = fontSize === id
              return (
                <button
                  key={id}
                  onClick={() => { setFontSize(id); notify('info', 'Text size updated', `Size set to ${label}.`) }}
                  style={{
                    width: 40, height: 32,
                    background: active ? accentColor : 'transparent',
                    color: active ? 'var(--color-muted)' : 'var(--color-muted)',
                    border: 'none',
                    borderLeft: i > 0 ? '1px solid var(--color-raised)' : 'none',
                    fontSize: 'var(--text-base)', fontWeight: active ? 700 : 400,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-ui)',
                    WebkitTapHighlightColor: 'transparent',
                    transition: 'background var(--duration-fast), color var(--duration-fast)',
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Wallpaper */}
        <div style={{ ...lastRow, flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={rowLabel}>Wallpaper</span>
          <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
            {WALLPAPERS.map(w => (
              <button
                key={w.id}
                onClick={() => { setWallpaper(w.id); notify('success', 'Wallpaper changed', `Now using ${w.label}.`) }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                  WebkitTapHighlightColor: 'transparent',
                }}
              >
                <div style={{
                  width: 72, height: 48, borderRadius: 'var(--radius-window)',
                  background: w.preview,
                  border: wallpaper === w.id ? `2px solid ${accentColor}` : '2px solid var(--color-raised)',
                  transition: 'border-color var(--duration-fast)',
                  boxShadow: wallpaper === w.id ? `0 0 8px ${alpha(accentColor, 40)}` : 'none',
                }} />
                <div style={{
                  fontSize: 'var(--text-xs)', color: wallpaper === w.id ? accentColor : 'var(--color-muted)',
                  textAlign: 'center', marginTop: 4,
                  fontFamily: 'var(--font-ui)',
                }}>
                  {w.label}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── SYSTEM ── */}
      <div style={groupHeader}>System</div>
      <div style={group}>

        <div style={row}>
          <div style={{ flex: 1 }}>
            <div style={rowLabel}>Version</div>
            <div style={rowSub}>DeanOS v2.1.0</div>
          </div>
          <span style={{
            fontSize: 'var(--text-sm)', color: 'var(--color-blue)',
            fontFamily: 'var(--font-mono)',
          }}>Up to date</span>
        </div>

        <div style={lastRow}>
          <div style={{ flex: 1 }}>
            <div style={{ ...rowLabel, color: confirmReset ? 'var(--color-red)' : 'var(--color-text)' }}>
              Reset All Settings
            </div>
            <div style={rowSub}>Restore defaults</div>
          </div>
          <button
            onClick={() => {
              if (confirmReset) {
                reset()
                notify('warning', 'Settings reset', 'Restored to defaults.')
                setConfirmReset(false)
              } else {
                setConfirmReset(true)
                setTimeout(() => setConfirmReset(false), 3000)
              }
            }}
            style={{
              padding: '7px 14px', borderRadius: 'var(--radius-window)',
              border: '1px solid var(--color-red)',
              background: confirmReset ? 'var(--color-red)' : 'color-mix(in srgb, var(--color-red) 10%, transparent)',
              color: confirmReset ? 'var(--color-text)' : 'var(--color-red)',
              fontSize: 'var(--text-base)', cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              WebkitTapHighlightColor: 'transparent',
              transition: 'background var(--duration-fast), color var(--duration-fast)',
            }}
          >
            {confirmReset ? 'Confirm' : 'Reset'}
          </button>
        </div>
      </div>

      {/* ── ABOUT ── */}
      <div style={groupHeader}>About</div>
      <div style={group}>
        {([
          ['OS',     'DeanOS Linux'],
          ['Kernel', '6.1.0-deanos'],
          ['Author', 'Dean Cimatu'],
          ['Stack',  'React 18 · TypeScript · Vite'],
        ] as const).map(([k, v], i, arr) => (
          <div key={k} style={i < arr.length - 1 ? row : lastRow}>
            <span style={{ ...rowLabel, flex: 'none', width: 80, color: 'var(--color-muted)', fontSize: 'var(--text-md)' }}>{k}</span>
            <span style={{ fontSize: 'var(--text-md)', color: 'var(--color-text)', fontFamily: 'var(--font-mono)', flex: 1 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* Links */}
      <div style={groupHeader}>Connect</div>
      <div style={group}>
        {[
          { label: 'GitHub',    href: 'https://github.com/Dean-Cimatu',        sub: '@Dean-Cimatu' },
          { label: 'LinkedIn',  href: 'https://linkedin.com/in/dean-cimatu',   sub: 'dean-cimatu'  },
          { label: 'Email',     href: 'mailto:deancimatu@gmail.com',            sub: 'deancimatu@gmail.com' },
        ].map(({ label, href, sub }, i, arr) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', padding: '14px 16px', gap: 12,
              borderBottom: i < arr.length - 1 ? '1px solid var(--color-raised)' : 'none',
              textDecoration: 'none',
            }}
          >
            <div style={{ flex: 1 }}>
              <div style={rowLabel}>{label}</div>
              <div style={{ ...rowSub, fontFamily: 'var(--font-mono)' }}>{sub}</div>
            </div>
            <span style={{ color: 'var(--color-muted)', display: 'flex' }}><PixelIcon name="forward" /></span>
          </a>
        ))}
      </div>

    </div>
  )
}
