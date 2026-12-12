import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useWeather, describeCode } from '../../../hooks/useWeather'
import { Icon } from '../Icon'

function WeatherPopover() {
  const ref = useRef<HTMLDivElement>(null)

  const { data, loading, error } = useWeather()

  const dayLabel = (dateStr: string, i: number) => {
    if (i === 0) return 'Today'
    if (i === 1) return 'Tomorrow'
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long' })
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute', top: 'var(--pop-top, calc(100% + 6px))', bottom: 'var(--pop-bottom, auto)', right: 0, width: '240px',
        backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '16px', boxShadow: 'var(--shadow-menu)', zIndex: 9999,
        fontFamily: 'var(--font-chrome)',
      }}
    >
      <div style={{ color: 'var(--color-text)', fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '12px' }}>
        London, UK
      </div>

      {loading && (
        <div style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', padding: '8px 0' }}>Fetching weather…</div>
      )}

      {error && (
        <div style={{ color: 'var(--color-red)', fontSize: 'var(--text-sm)', padding: '8px 0' }}>
          Could not load weather data.
        </div>
      )}

      {data && !loading && (
        <>
          {/* Current conditions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <Icon name={describeCode(data.current.code).icon} size={32} />
            <div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 700, color: 'var(--color-text)', lineHeight: 1 }}>
                {data.current.temp}°C
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: '2px' }}>
                {describeCode(data.current.code).label}
              </div>
            </div>
          </div>

          {/* Humidity + wind */}
          <div style={{ display: 'flex', gap: '16px', marginBottom: '14px' }}>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
              <Icon name="droplet" label="Humidity" /> {data.current.humidity}%
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
              <Icon name="wind" label="Wind" /> {data.current.windSpeed} km/h
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px solid var(--color-raised)', marginBottom: '12px' }} />

          {/* 3-day forecast */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.forecast.map((day, i) => (
              <div key={day.date} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontSize: 'var(--text-sm)', color: i === 0 ? 'var(--color-text)' : 'var(--color-muted)', width: 72 }}>
                  {dayLabel(day.date, i)}
                </span>
                <Icon name={describeCode(day.code).icon} label={describeCode(day.code).label} />
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', textAlign: 'right' }}>
                  <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{day.high}°</span>
                  {' / '}
                  <span>{day.low}°</span>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  )
}

export function WeatherWidget({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { data, loading } = useWeather()

  const label = loading
    ? '…'
    : data
      ? <><span style={{ display: 'flex', color: 'var(--bar-icon, var(--bar-fg))' }}><Icon name={describeCode(data.current.code).icon} label={describeCode(data.current.code).label} /></span>{data.current.temp}°C</>
      : '—'

  return (
    <div
      style={{ position: 'relative' }}
      onMouseDown={e => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={data && !loading ? `Weather, ${describeCode(data.current.code).label}, ${data.current.temp}°C` : 'Weather'}
        aria-expanded={open}
        onClick={e => { e.stopPropagation(); onToggle() }}
        className="btn-reset hv-bg"
        style={{
          display: 'flex', alignItems: 'center', padding: '3px 8px', borderRadius: 'var(--radius-control)',
          cursor: 'pointer', height: '30px', gap: '4px',
          '--bg': open ? 'var(--bar-hover)' : 'transparent', '--bg-hover': 'var(--bar-hover)',
          transition: 'background-color var(--duration-fast)',
          fontFamily: 'var(--font-chrome)', fontSize: 'var(--text-sm)', color: 'var(--bar-fg)',
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </button>
      <AnimatePresence>
        {open && <WeatherPopover />}
      </AnimatePresence>
    </div>
  )
}
