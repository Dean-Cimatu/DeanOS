import { useWindowStore } from '../../store/windowStore'
import { alpha } from '../../styles/color'

interface GameCard {
  id: string
  title: string
  description: string
  tags: string[]
  engine: string
  iconEmoji: string
  color: string
  windowId: string
  windowTitle: string
  width: number
  height: number
}

const GAMES: GameCard[] = [
  {
    id: 'pico-racer',
    title: 'Pico Racer',
    description: 'A pseudo-3D outrun-style racing game. Build in Pico-8.',
    tags: ['Pico-8', 'Lua', 'Pseudo-3D'],
    engine: 'Pico-8',
    iconEmoji: '🏎️',
    color: 'var(--color-yellow)',
    windowId: 'picoracer',
    windowTitle: 'Pico Racer',
    width: 640,
    height: 520,
  },
  {
    id: 'rogue-survivor',
    title: 'Rogue Survivor',
    description: 'A top-down auto-attacking roguelike survivor. Built in Godot.',
    tags: ['Godot 4', 'GDScript', 'Roguelike'],
    engine: 'Godot 4',
    iconEmoji: '⚔️',
    color: 'var(--color-blue)',
    windowId: 'roguesurvivor',
    windowTitle: 'Rogue Survivor',
    width: 800,
    height: 600,
  },
]

export default function GameLibrary() {
  const { openWindow, focusWindow, windows } = useWindowStore()

  function launch(game: GameCard) {
    if (windows[game.windowId]) {
      focusWindow(game.windowId)
      return
    }
    openWindow({
      id: game.windowId,
      title: game.windowTitle,
      x: 120, y: 80,
      width: game.width, height: game.height,
      zIndex: 1, minimised: false, maximised: false,
      preMaxX: 120, preMaxY: 80,
      preMaxWidth: game.width, preMaxHeight: game.height,
    })
  }

  return (
    <div style={{
      width: '100%', height: '100%',
      backgroundColor: 'var(--color-surface)',
      fontFamily: 'var(--font-ui)',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px 12px',
        borderBottom: '1px solid var(--color-raised)',
        backgroundColor: 'var(--color-bg)',
        flexShrink: 0,
      }}>
        <div style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--color-text)' }}>Games</div>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: '2px' }}>
          {GAMES.length} games — in development
        </div>
      </div>

      {/* Grid */}
      <div style={{
        flex: 1, overflowY: 'auto',
        padding: '24px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '16px',
        alignContent: 'start',
      }}>
        {GAMES.map(game => (
          <div
            key={game.id}
            onClick={() => launch(game)}
            style={{
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-raised)',
              borderRadius: 'var(--radius-window)',
              overflow: 'hidden',
              cursor: 'pointer',
              transition: 'border-color var(--duration-fast), transform var(--duration-fast), box-shadow var(--duration-fast)',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement
              el.style.borderColor = game.color
              el.style.transform = 'translateY(-2px)'
              el.style.boxShadow = `0 8px 28px color-mix(in srgb, var(--color-shadow) 40%, transparent), 0 0 0 1px ${alpha(game.color, 27)}`
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement
              el.style.borderColor = 'var(--color-raised)'
              el.style.transform = 'none'
              el.style.boxShadow = 'none'
            }}
          >
            {/* Banner */}
            <div style={{
              height: '110px',
              backgroundColor: 'var(--color-bg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 'var(--text-4xl)', position: 'relative',
              borderBottom: `2px solid ${alpha(game.color, 20)}`,
            }}>
              {game.iconEmoji}
              {/* IN DEV badge */}
              <div style={{
                position: 'absolute', top: '10px', right: '10px',
                backgroundColor: 'var(--color-yellow)', color: 'var(--color-muted)',
                fontSize: 'var(--text-xs)', fontWeight: 700,
                padding: '2px 8px', borderRadius: 'var(--radius-round)',
                letterSpacing: '0.07em', fontFamily: 'var(--font-mono)',
              }}>
                IN DEV
              </div>
            </div>

            {/* Info */}
            <div style={{ padding: '12px 14px' }}>
              <div style={{ fontSize: 'var(--text-md)', fontWeight: 600, color: 'var(--color-text)', marginBottom: '4px' }}>
                {game.title}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', lineHeight: 1.5, marginBottom: '10px' }}>
                {game.description}
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                {game.tags.map(tag => (
                  <span key={tag} style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-raised)',
                    color: 'var(--color-muted)', fontSize: 'var(--text-xs)',
                    padding: '2px 7px', borderRadius: 'var(--radius-control)',
                    fontFamily: 'var(--font-mono)',
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Launch row */}
            <div style={{
              borderTop: '1px solid var(--color-raised)',
              padding: '8px 14px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                Built with {game.engine}
              </span>
              <span style={{
                fontSize: 'var(--text-xs)', color: game.color,
                fontFamily: 'var(--font-mono)',
              }}>
                Open ›
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
