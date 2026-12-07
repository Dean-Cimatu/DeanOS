import { useWeather, describeCode } from '../../hooks/useWeather'
import { PixelIcon } from '../../components/os/PixelIcon'

const DAY_LABELS = ['Today', 'Tomorrow', 'Day 3']

export const MobileWeather = () => {
  const { data, loading, error } = useWeather()

  if (loading) return (
    <div style={{
      height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: 12,
      background: 'linear-gradient(160deg, var(--color-surface) 0%, var(--color-raised) 100%)',
    }}>
      <div style={{
        width: 120, height: 20, borderRadius: 'var(--radius-window)',
        background: 'color-mix(in srgb, var(--color-text) 8%, transparent)',
        animation: 'pulse 1.5s ease-in-out infinite',
      }} />
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}`}</style>
    </div>
  )

  if (error || !data) return (
    <div style={{
      height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(160deg, var(--color-surface) 0%, var(--color-raised) 100%)',
      color: 'var(--color-muted)', fontSize: 'var(--text-md)', fontFamily: 'var(--font-ui)',
    }}>
      Unable to load weather
    </div>
  )

  const { label, icon } = describeCode(data.current.code)

  return (
    <div style={{
      height: '100%', overflowY: 'auto',
      background: 'linear-gradient(160deg, var(--color-surface) 0%, var(--color-raised) 60%, var(--color-bg) 100%)',
      fontFamily: 'var(--font-ui)',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* Current conditions hero */}
      <div style={{
        padding: '40px 24px 32px',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        textAlign: 'center',
      }}>
        <PixelIcon name={icon} size={64} />

        <div style={{
          fontSize: 'var(--text-5xl)', fontWeight: 200, color: 'var(--color-text)',
          letterSpacing: '-0.04em', lineHeight: 1.1, marginTop: 16,
        }}>
          {data.current.temp}°
        </div>

        <div style={{ fontSize: 'var(--text-xl)', color: 'color-mix(in srgb, var(--color-text) 70%, transparent)', marginTop: 4 }}>
          {label}
        </div>

        <div style={{
          fontSize: 'var(--text-base)', color: 'color-mix(in srgb, var(--color-text) 40%, transparent)',
          marginTop: 8, letterSpacing: '0.05em',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}>
          <PixelIcon name="pin" /> London, UK
        </div>
      </div>

      {/* Stats row */}
      <div style={{
        display: 'flex', justifyContent: 'space-around',
        margin: '0 16px',
        background: 'color-mix(in srgb, var(--color-text) 7%, transparent)',
        borderRadius: 'var(--radius-window)',
        border: '1px solid color-mix(in srgb, var(--color-text) 10%, transparent)',
        padding: '16px 8px',
      }}>
        {[
          { label: 'Humidity', value: `${data.current.humidity}%`, icon: 'droplet' },
          { label: 'Wind', value: `${data.current.windSpeed} km/h`, icon: 'wind' },
        ].map(({ label, value, icon }) => (
          <div key={label} style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          }}>
            <PixelIcon name={icon} size={32} />
            <span style={{ fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--color-text)' }}>{value}</span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'color-mix(in srgb, var(--color-text) 40%, transparent)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* 3-day forecast */}
      <div style={{
        margin: '16px 16px 24px',
        background: 'color-mix(in srgb, var(--color-text) 7%, transparent)',
        borderRadius: 'var(--radius-window)',
        border: '1px solid color-mix(in srgb, var(--color-text) 10%, transparent)',
        overflow: 'hidden',
      }}>
        {data.forecast.map((day, i) => {
          const { icon: fe, label: fl } = describeCode(day.code)
          return (
            <div key={day.date} style={{
              display: 'flex', alignItems: 'center',
              padding: '14px 20px',
              borderBottom: i < data.forecast.length - 1 ? '1px solid color-mix(in srgb, var(--color-text) 8%, transparent)' : 'none',
            }}>
              <span style={{ fontSize: 'var(--text-base)', color: 'color-mix(in srgb, var(--color-text) 60%, transparent)', width: 72 }}>
                {DAY_LABELS[i]}
              </span>
              <span style={{ marginRight: 10 }}><PixelIcon name={fe} label={fl} /></span>
              <span style={{ flex: 1, fontSize: 'var(--text-base)', color: 'color-mix(in srgb, var(--color-text) 50%, transparent)' }}>{fl}</span>
              <span style={{ fontSize: 'var(--text-base)', color: 'var(--color-text)', fontWeight: 600 }}>{day.high}°</span>
              <span style={{ fontSize: 'var(--text-base)', color: 'color-mix(in srgb, var(--color-text) 40%, transparent)', marginLeft: 8 }}>{day.low}°</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
