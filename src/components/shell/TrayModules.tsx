import { NotificationBell } from '../os/tray/NotificationBell'
import { WeatherWidget } from '../os/tray/WeatherWidget'
import { WiFiWidget } from '../os/tray/WiFiWidget'
import { VolumeWidget } from '../os/tray/VolumeWidget'
import { BatteryWidget } from '../os/tray/BatteryWidget'
import { ClockWidget } from '../os/tray/ClockWidget'

export type TrayPanel = 'notif' | 'weather' | 'wifi' | 'volume' | 'battery' | 'clock'

export interface TrayProps {
  active: TrayPanel | null
  toggle: (panel: TrayPanel) => void
}

/** The status widgets, in whichever order a bar wants them. */
export function Tray({ active, toggle, items }: TrayProps & { items: TrayPanel[] }) {
  const widget = (p: TrayPanel) => {
    const props = { open: active === p, onToggle: () => toggle(p) }
    switch (p) {
      case 'notif': return <NotificationBell key={p} {...props} />
      case 'weather': return <WeatherWidget key={p} {...props} />
      case 'wifi': return <WiFiWidget key={p} {...props} />
      case 'volume': return <VolumeWidget key={p} {...props} />
      case 'battery': return <BatteryWidget key={p} {...props} />
      case 'clock': return <ClockWidget key={p} {...props} />
    }
  }
  return <>{items.map(widget)}</>
}
