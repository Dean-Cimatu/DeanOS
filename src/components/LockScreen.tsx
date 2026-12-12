import { useEffect, useState, type ReactNode } from 'react'
import { motion, useAnimation } from 'framer-motion'
import { useSystemStore } from '../store/systemStore'
import { playErrorPing, playStartupChime } from '../lib/sounds'
import { useWallpaper } from '../lib/wallpaper'
import { useSettingsStore } from '../store/settingsStore'
import { Icon } from './os/Icon'

const PASSWORD = 'password'

function useClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

export default function LockScreen() {
  const wallpaperStyle = useWallpaper(useSettingsStore(s => s.wallpaper))
  const { unlock, logout, shutdown, restart } = useSystemStore()
  // Guests have no password, so their lock screen just unlocks
  const isGuest = useSystemStore(s => s.profile) === 'guest'

  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  // The hint only appears once a password has been wrong
  const [attempts, setAttempts] = useState(0)

  const now = useClock()
  const formControls = useAnimation()

  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    formControls.start({ opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 22, delay: 0.1 } })
  }, [])

  const handleUnlock = async () => {
    if (password === PASSWORD) {
      playStartupChime()
      await formControls.start({ opacity: 0, scale: 1.03, transition: { duration: 0.25 } })
      unlock()
    } else {
      playErrorPing()
      setAttempts(a => a + 1)
      setError(true)
      await formControls.start({ x: [-10, 10, -6, 6, -2, 2, 0], transition: { duration: 0.4 } })
      formControls.set({ x: 0 })
      setTimeout(() => setError(false), 3500)
    }
  }

  // Guest: GNOME's calm lock screen, a big clock over the blurred
  // wallpaper. Dean: a hyprlock-style rice, a huge mono clock and a framed
  // password pill on a darkened wallpaper.
  const riced = !isGuest
  const onWall = 'var(--color-on-wallpaper)'
  const shadow = '0 1px 4px color-mix(in srgb, var(--color-shadow) 55%, transparent)'

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        fontFamily: 'var(--font-chrome)', overflow: 'hidden', userSelect: 'none',
        color: onWall, textShadow: shadow, background: 'var(--color-bg)',
      }}
    >
      {/* The wallpaper, blurred on Guest and dimmed on both so text stays readable */}
      <div aria-hidden style={{
        position: 'absolute', inset: riced ? 0 : -40, ...wallpaperStyle,
        filter: riced ? 'brightness(0.55)' : 'blur(24px) brightness(0.8)',
      }} />

      {/* Clock */}
      <div style={{ textAlign: 'center', marginTop: riced ? '14vh' : '18vh', zIndex: 1 }}>
        {riced && (
          <div style={{ fontSize: 'var(--text-md)', color: 'var(--win-border-active)', marginBottom: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name="lock" /> locked
          </div>
        )}
        <div style={{
          fontSize: riced ? 'calc(var(--text-6xl) * 1.6)' : 'var(--text-6xl)',
          fontWeight: riced ? 700 : 300, lineHeight: 1, letterSpacing: riced ? '-0.02em' : 0,
        }}>
          {timeStr}
        </div>
        <div style={{ fontSize: 'var(--text-xl)', marginTop: 12, opacity: 0.85 }}>
          {riced
            ? now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase()
            : dateStr}
        </div>
      </div>

      {/* Unlock form */}
      <motion.div
        animate={formControls}
        initial={{ opacity: 0, y: 20 }}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          marginTop: 'auto', marginBottom: '14vh',
          zIndex: 1, width: '320px', maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <span aria-hidden style={{
          width: 72, height: 72, marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: riced ? 'var(--radius-window)' : 'var(--radius-round)',
          background: riced ? 'var(--color-raised)' : 'color-mix(in srgb, var(--color-on-wallpaper) 25%, transparent)',
          border: riced ? '2px solid var(--win-border-active)' : 'none',
          color: riced ? 'var(--win-border-active)' : onWall,
          fontSize: 'var(--text-xl)', fontWeight: 600, textShadow: 'none',
        }}>
          {isGuest ? 'G' : 'DC'}
        </span>
        <h1 style={{ margin: '0 0 18px', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
          {isGuest ? 'Guest' : <><span style={{ color: 'var(--term-green)' }}>dean</span>@<span style={{ color: 'var(--term-cyan)' }}>deanos</span></>}
        </h1>

        {isGuest ? (
          <button
            type="button"
            autoFocus
            onClick={unlock}
            className="btn-reset hv-bg"
            style={{
              '--bg': 'color-mix(in srgb, var(--color-on-wallpaper) 22%, transparent)',
              '--bg-hover': 'color-mix(in srgb, var(--color-on-wallpaper) 32%, transparent)',
              color: onWall, fontWeight: 600, fontSize: 'var(--text-md)', textShadow: 'none',
              padding: '10px 32px', borderRadius: 'var(--radius-round)', backdropFilter: 'blur(8px)',
            }}
          >
            Unlock
          </button>
        ) : (<>

        {/* hyprlock's input field: a rounded pill with a coloured frame */}
        <div className="field" style={{
          width: '100%',
          display: 'flex', alignItems: 'center',
          backgroundColor: 'color-mix(in srgb, var(--color-bg) 85%, transparent)',
          border: `2px solid ${error ? 'var(--color-red)' : 'var(--win-border-active)'}`,
          borderRadius: 'var(--radius-round)',
          marginBottom: '8px', textShadow: 'none',
        }}>
          <input
            type="password"
            placeholder="input password..."
            aria-label="Password"
            aria-describedby={attempts > 0 ? 'lock-hint' : undefined}
            aria-invalid={error}
            autoFocus
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleUnlock() }}
            style={{
              flex: 1, minWidth: 0, background: 'transparent', border: 'none', textAlign: 'center',
              padding: '12px 0 12px 44px', color: 'var(--color-text)',
              fontSize: 'var(--text-md)', fontFamily: 'var(--font-mono)', caretColor: 'var(--win-border-active)',
            }}
          />
          <button
            type="button"
            aria-label="Unlock"
            onClick={handleUnlock}
            className="btn-reset hv-bg hv-fg"
            style={{
              '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
              '--fg': password.length > 0 ? 'var(--color-text)' : 'var(--color-muted)', '--fg-hover': 'var(--color-text)',
              width: 36, height: 36, marginRight: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 'var(--radius-round)',
            }}
          >
            <Icon name="arrowRight" />
          </button>
        </div>

        {attempts > 0 && <div id="lock-hint" style={{ width: '100%', textAlign: 'center', fontSize: 'var(--text-sm)', opacity: 0.85 }}>
          hint: the password is <span style={{ color: 'var(--win-border-active)' }}>password</span>
        </div>}
        <div role="status" style={{ width: '100%', textAlign: 'center', minHeight: '20px', marginTop: '6px', fontSize: 'var(--text-sm)', color: 'var(--color-red)' }}>
          {error && 'Incorrect password.'}
        </div>
        </>)}

        <button
          type="button"
          onClick={() => logout()}
          className="btn-reset hv-op hv-underline"
          style={{ '--op': '0.8', '--op-hover': '1', color: onWall, marginTop: '12px', fontSize: 'var(--text-sm)' }}
        >
          {riced ? 'switch user' : 'Switch user'}
        </button>
      </motion.div>

      {/* Power options, floating over the wallpaper */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '48px', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
        padding: '0 12px', gap: '2px',
        '--color-muted': onWall,
      }}>
        <BottomBtn label="Restart" onClick={restart}><Icon name="refresh" /></BottomBtn>
        <BottomBtn label="Shut down" danger onClick={shutdown}><Icon name="power" /></BottomBtn>
      </div>
    </div>
  )
}

function BottomBtn({ children, label, danger = false, onClick }: {
  children: ReactNode; label: string; danger?: boolean; onClick: () => void
}) {
  return (
    <button
      type="button"
      className="btn-reset hv-bg hv-fg"
      title={label}
      onClick={onClick}
      style={{
        '--bg': 'transparent', '--bg-hover': 'var(--color-raised)',
        '--fg': 'var(--color-muted)', '--fg-hover': danger ? 'var(--color-red)' : 'var(--color-text)',
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: 'var(--radius-control)',
        fontSize: 'var(--text-sm)',
      }}
    >
      {children}{label}
    </button>
  )
}
