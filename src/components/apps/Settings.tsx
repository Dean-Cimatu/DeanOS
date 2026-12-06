import { useState, type ReactNode, type CSSProperties } from 'react'
import { useSettingsStore } from '../../store/settingsStore'
import { useSystemStore } from '../../store/systemStore'
import { alpha } from '../../styles/color'

type Section = 'display' | 'wallpaper' | 'system' | 'about'

// ── Sidebar icons ──────────────────────────────────────────────────────────────

const ICONS: Record<Section, ReactNode> = {
  display: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>
  ),
  wallpaper: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  ),
  system: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
  ),
  about: (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="8.01"/>
      <polyline points="11 12 12 12 12 16 13 16"/>
    </svg>
  ),
}

const SECTIONS: { id: Section; label: string }[] = [
  { id: 'display',   label: 'Display' },
  { id: 'wallpaper', label: 'Wallpaper' },
  { id: 'system',    label: 'System' },
  { id: 'about',     label: 'About DeanOS' },
]

// ── Data ───────────────────────────────────────────────────────────────────────

// Accent choices come from the palette, so each value is a token reference
const ACCENTS: { hex: string; name: string }[] = [
  { hex: 'var(--color-blue)', name: 'Blue' },
  { hex: 'var(--color-green)', name: 'Green' },
  { hex: 'var(--color-yellow)', name: 'Yellow' },
  { hex: 'var(--color-red)', name: 'Red' },
]

const WALLPAPERS: { id: 'aurora' | 'grid' | 'minimal'; label: string; preview: string }[] = [
  {
    id: 'aurora',
    label: 'Aurora',
    preview: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-raised) 50%, var(--color-raised) 100%)',
  },
  {
    id: 'grid',
    label: 'Grid',
    preview:
      'repeating-linear-gradient(0deg,transparent,transparent 9px,var(--color-surface) 9px,var(--color-surface) 10px),repeating-linear-gradient(90deg,transparent,transparent 9px,var(--color-surface) 9px,var(--color-surface) 10px),var(--color-bg)',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    preview: 'var(--color-bg)',
  },
]

const FONT_SIZES: { id: 'small' | 'medium' | 'large'; label: string }[] = [
  { id: 'small',  label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'large',  label: 'Large' },
]

// ── Shared styles ──────────────────────────────────────────────────────────────

const sectionTitle: CSSProperties = {
  color: 'var(--color-text)', fontSize: 'var(--text-xl)', fontWeight: 700,
  fontFamily: 'var(--font-ui)', marginBottom: '24px',
}

const fieldLabel: CSSProperties = {
  fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontFamily: 'var(--font-ui)',
  textTransform: 'uppercase', letterSpacing: '0.08em',
  marginBottom: '12px', display: 'block',
}

const card: CSSProperties = {
  backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)',
  borderRadius: 'var(--radius-window)', overflow: 'hidden',
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function Settings() {
  const [section, setSection] = useState<Section>('display')

  const {
    accentColor, setAccentColor,
    wallpaper,    setWallpaper,
    fontSize,     setFontSize,
    reset,
  } = useSettingsStore()

  const addNotification = useSystemStore(s => s.addNotification)

  const notify = (type: 'info' | 'success' | 'warning' | 'error', title: string, message: string) =>
    addNotification({ type, title, message })

  return (
    <div style={{
      display: 'flex', width: '100%', height: '100%', backgroundColor: 'var(--color-surface)',
      fontFamily: 'var(--font-ui)', overflow: 'hidden',
    }}>
      {/* ── Sidebar ── */}
      <div style={{
        width: 200, flexShrink: 0,
        backgroundColor: 'var(--color-bg)', borderRight: '1px solid var(--color-raised)',
        display: 'flex', flexDirection: 'column', padding: '12px 8px',
        overflowY: 'auto',
      }}>
        <div style={{
          padding: '8px 12px 16px', color: 'var(--color-muted)',
          fontSize: 'var(--text-xs)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase',
        }}>
          Settings
        </div>

        {SECTIONS.map(s => {
          const active = section === s.id
          return (
            <button
              key={s.id}
              onClick={() => setSection(s.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 12px',
                borderRadius: active ? '0 7px 7px 0' : '7px',
                border: 'none',
                borderLeft: active ? '2px solid var(--color-blue)' : '2px solid transparent',
                background: active ? 'var(--color-raised)' : 'transparent',
                color: active ? 'var(--color-text)' : 'var(--color-muted)',
                fontSize: 'var(--text-base)', cursor: 'pointer', width: '100%', textAlign: 'left',
                fontFamily: 'var(--font-ui)', transition: 'background var(--duration-fast), color var(--duration-fast)',
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--color-surface)'; e.currentTarget.style.color = 'var(--color-text)' } }}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-muted)' } }}
            >
              {ICONS[s.id]}
              {s.label}
            </button>
          )
        })}
      </div>

      {/* ── Content ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px' }}>

        {/* ── Display ── */}
        {section === 'display' && (
          <div>
            <div style={sectionTitle}>Display</div>

            {/* Accent colour */}
            <div style={{ marginBottom: '32px' }}>
              <span style={fieldLabel}>Accent Color</span>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {ACCENTS.map(({ hex, name }) => (
                  <div
                    key={hex}
                    title={name}
                    onClick={() => { setAccentColor(hex); notify('info', 'Accent updated', `Now using ${name}.`) }}
                    style={{
                      width: 32, height: 32, borderRadius: 'var(--radius-round)',
                      backgroundColor: hex, cursor: 'pointer',
                      boxShadow: accentColor === hex
                        ? `0 0 0 2px var(--color-muted), 0 0 0 4px ${hex}`
                        : '0 0 0 2px transparent',
                      transition: 'box-shadow var(--duration-fast)',
                    }}
                  />
                ))}
              </div>
              <div style={{ marginTop: '10px', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                Current: <span style={{ color: accentColor }}>{ACCENTS.find(a => a.hex === accentColor)?.name ?? 'Custom'}</span>
              </div>
            </div>

            {/* Font size */}
            <div style={{ marginBottom: '32px' }}>
              <span style={fieldLabel}>Font Size</span>
              <div style={{ display: 'flex', gap: '0' }}>
                {FONT_SIZES.map(({ id, label }, i) => {
                  const active = fontSize === id
                  const radius = i === 0 ? '7px 0 0 7px' : i === FONT_SIZES.length - 1 ? '0 7px 7px 0' : '0'
                  return (
                    <button
                      key={id}
                      onClick={() => { setFontSize(id); notify('info', 'Font size updated', `Size set to ${label}.`) }}
                      style={{
                        padding: '7px 20px', border: `1px solid ${active ? accentColor : 'var(--color-muted)'}`,
                        background: active ? `color-mix(in srgb, var(--color-blue) 12%, transparent)` : 'var(--color-surface)',
                        color: active ? accentColor : 'var(--color-muted)',
                        fontSize: 'var(--text-base)', cursor: 'pointer', fontFamily: 'var(--font-ui)',
                        borderRadius: radius,
                        marginLeft: i === 0 ? 0 : '-1px',
                        fontWeight: active ? 600 : 400,
                        transition: 'background var(--duration-fast), color var(--duration-fast), border-color var(--duration-fast)',
                        position: 'relative', zIndex: active ? 1 : 0,
                      }}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </div>

          </div>
        )}

        {/* ── Wallpaper ── */}
        {section === 'wallpaper' && (
          <div>
            <div style={sectionTitle}>Wallpaper</div>

            {/* Gradient wallpapers */}
            <div style={{ marginBottom: '28px' }}>
              <span style={fieldLabel}>Gradient</span>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {WALLPAPERS.map(w => (
                  <div
                    key={w.id}
                    onClick={() => { setWallpaper(w.id); notify('success', 'Wallpaper changed', `Now using ${w.label}.`) }}
                    style={{
                      cursor: 'pointer', borderRadius: 'var(--radius-window)', overflow: 'hidden',
                      border: wallpaper === w.id ? `2px solid ${accentColor}` : '2px solid var(--color-raised)',
                      transition: 'border-color var(--duration-fast)',
                      boxShadow: wallpaper === w.id ? `0 0 12px ${alpha(accentColor, 27)}` : 'none',
                    }}
                  >
                    <div style={{ width: 120, height: 80, background: w.preview }} />
                    <div style={{
                      backgroundColor: 'var(--color-raised)', padding: '8px 12px',
                      fontSize: 'var(--text-sm)', fontFamily: 'var(--font-ui)',
                      color: wallpaper === w.id ? accentColor : 'var(--color-muted)',
                      textAlign: 'center',
                    }}>
                      {w.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Photo wallpapers */}
            <div>
              <span style={fieldLabel}>Photos</span>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {[
                  { label: 'London Skyline', preview: 'linear-gradient(180deg, var(--color-surface) 0%, var(--color-raised) 40%, var(--color-raised) 70%, var(--color-red) 100%)', desc: 'Night over the Thames' },
                  { label: 'Mountain Pass', preview: 'linear-gradient(180deg, var(--color-raised) 0%, var(--color-raised) 30%, var(--color-muted) 65%, var(--color-text) 100%)', desc: 'Alpine morning light' },
                  { label: 'Deep Ocean', preview: 'linear-gradient(180deg, var(--color-surface) 0%, var(--color-raised) 30%, var(--color-blue) 65%, var(--color-blue) 100%)', desc: 'Pacific blue' },
                  { label: 'Desert Dusk', preview: 'linear-gradient(180deg, var(--color-raised) 0%, var(--color-blue) 30%, var(--color-yellow) 65%, var(--color-yellow) 100%)', desc: 'Sahara at golden hour' },
                ].map(w => (
                  <div
                    key={w.label}
                    onClick={() => notify('info', 'Photos coming soon', 'Upload your own photos in a future update.')}
                    style={{
                      cursor: 'pointer', borderRadius: 'var(--radius-window)', overflow: 'hidden',
                      border: '2px solid var(--color-raised)',
                      opacity: 0.75,
                      transition: 'opacity var(--duration-fast), border-color var(--duration-fast)',
                      position: 'relative',
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-raised)' }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '0.75'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-raised)' }}
                  >
                    <div style={{ width: 120, height: 80, background: w.preview, position: 'relative' }}>
                      <div style={{
                        position: 'absolute', inset: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 'var(--text-xs)', color: 'color-mix(in srgb, var(--color-text) 45%, transparent)',
                        fontFamily: 'var(--font-ui)',
                      }}>
                        {w.desc}
                      </div>
                    </div>
                    <div style={{
                      backgroundColor: 'var(--color-raised)', padding: '8px 12px',
                      fontSize: 'var(--text-sm)', fontFamily: 'var(--font-ui)',
                      color: 'var(--color-muted)', textAlign: 'center',
                    }}>
                      {w.label}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '12px', fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>
                Photo wallpapers are placeholder previews — upload support coming soon.
              </div>
            </div>
          </div>
        )}

        {/* ── System ── */}
        {section === 'system' && (
          <div>
            <div style={sectionTitle}>System</div>

            {/* Version card */}
            <div style={{ ...card, padding: '20px 24px', marginBottom: '20px' }}>
              <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--color-text)', marginBottom: '4px', fontFamily: 'var(--font-ui)' }}>
                DeanOS v2.1.0
              </div>
              <div style={{ fontSize: 'var(--text-base)', color: 'var(--color-muted)', marginBottom: '2px' }}>
                Built with React 18 + TypeScript + Vite
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: '2px' }}>
                Kernel 6.1.0-deanos · Dean-Compositor
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ ...card, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 'var(--text-base)', color: 'var(--color-text)', marginBottom: '2px' }}>Check for updates</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>You are on the latest release</div>
                </div>
                <button
                  onClick={() => notify('success', 'Up to date', 'You are on the latest version (v2.1.0).')}
                  style={{
                    padding: '7px 16px', borderRadius: 'var(--radius-window)', border: `1px solid ${accentColor}`,
                    background: `color-mix(in srgb, var(--color-blue) 8%, transparent)`, color: accentColor,
                    fontSize: 'var(--text-sm)', cursor: 'pointer', fontFamily: 'var(--font-ui)',
                    fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0, transition: 'background var(--duration-fast)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = `color-mix(in srgb, var(--color-blue) 18%, transparent)`)}
                  onMouseLeave={e => (e.currentTarget.style.background = `color-mix(in srgb, var(--color-blue) 8%, transparent)`)}
                >
                  Check now
                </button>
              </div>

              <div style={{ ...card, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 'var(--text-base)', color: 'var(--color-text)', marginBottom: '2px' }}>Reset all settings</div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Restore defaults: Aurora wallpaper, blue accent, medium font</div>
                </div>
                <button
                  onClick={() => { reset(); notify('warning', 'Settings reset', 'All settings restored to defaults.') }}
                  style={{
                    padding: '7px 16px', borderRadius: 'var(--radius-window)', border: '1px solid var(--color-red)',
                    background: 'color-mix(in srgb, var(--color-red) 8%, transparent)', color: 'var(--color-red)',
                    fontSize: 'var(--text-sm)', cursor: 'pointer', fontFamily: 'var(--font-ui)',
                    fontWeight: 500, whiteSpace: 'nowrap', flexShrink: 0, transition: 'background var(--duration-fast)',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--color-red) 18%, transparent)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'color-mix(in srgb, var(--color-red) 8%, transparent)')}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── About ── */}
        {section === 'about' && (
          <div>
            <div style={sectionTitle}>About DeanOS</div>

            {/* Logo card */}
            <div style={{
              ...card, padding: '24px',
              display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px',
            }}>
              <div style={{
                width: 64, height: 64, borderRadius: 'var(--radius-window)',
                background: 'linear-gradient(135deg, var(--color-blue), var(--color-blue))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, fontSize: 'var(--text-3xl)', fontFamily: 'var(--font-mono)',
                fontWeight: 700, color: 'white',
              }}>D</div>
              <div>
                <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: accentColor, marginBottom: '4px' }}>
                  DeanOS
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>v2.1.0 — Kernel 6.1.0-deanos</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: '2px' }}>
                  A browser-based portfolio OS
                </div>
              </div>
            </div>

            {/* System info */}
            <div style={{ ...card, marginBottom: '20px' }}>
              {[
                ['OS',         'DeanOS Linux x86_64'],
                ['Kernel',     '6.1.0-deanos'],
                ['Shell',      'deanos-terminal (bash-compatible)'],
                ['Compositor', 'Dean-Compositor (Framer Motion)'],
                ['Author',     'Dean Cimatu'],
              ].map(([k, v], i, arr) => (
                <div key={k} style={{
                  display: 'flex', alignItems: 'center', padding: '11px 20px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--color-raised)' : 'none',
                }}>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', width: 120, flexShrink: 0 }}>{k}</span>
                  <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Tech stack */}
            <div style={{ ...card, marginBottom: '20px' }}>
              <div style={{ padding: '14px 20px 10px', fontSize: 'var(--text-xs)', color: 'var(--color-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Tech Stack
              </div>
              {[
                { category: 'Runtime',    color: 'var(--color-blue)', items: ['React 18.3', 'TypeScript 5.4', 'Vite 5'] },
                { category: 'State',      color: 'var(--color-blue)', items: ['Zustand 4 (window, system, settings stores)'] },
                { category: 'Animation',  color: 'var(--color-green)', items: ['Framer Motion 11 (spring physics, AnimatePresence)'] },
                { category: 'Styling',    color: 'var(--color-yellow)', items: ['CSS custom properties (src/styles/tokens.css)', 'Atkinson Hyperlegible Next, Pixelify Sans, JetBrains Mono'] },
                { category: 'APIs',       color: 'var(--color-red)', items: ['Open-Meteo (weather, no key required)', 'Web Audio API (sounds)'] },
              ].map(({ category, color, items }, i, arr) => (
                <div key={category} style={{
                  padding: '10px 20px',
                  borderBottom: i < arr.length - 1 ? '1px solid var(--color-raised)' : 'none',
                  display: 'flex', gap: '12px',
                }}>
                  <span style={{ fontSize: 'var(--text-sm)', color, width: 100, flexShrink: 0, fontWeight: 600 }}>{category}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {items.map(item => (
                      <span key={item} style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Links */}
            <div style={{ display: 'flex', gap: '12px' }}>
              {[
                { label: 'GitHub', href: 'https://github.com/Dean-Cimatu', icon: 'GH' },
                { label: 'LinkedIn', href: 'https://linkedin.com/in/dean-cimatu', icon: 'in' },
                { label: 'deancimatu@gmail.com', href: 'mailto:deancimatu@gmail.com', icon: '@' },
              ].map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '9px 16px', borderRadius: 'var(--radius-window)',
                    border: `1px solid var(--color-raised)`, backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-text)', textDecoration: 'none',
                    fontSize: 'var(--text-base)', fontFamily: 'var(--font-ui)',
                    transition: 'border-color var(--duration-fast), color var(--duration-fast)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = accentColor; e.currentTarget.style.color = accentColor }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-raised)'; e.currentTarget.style.color = 'var(--color-text)' }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{icon}</span>
                  {label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
