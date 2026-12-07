import { lazy, Suspense, useState } from 'react'
import { isPhone } from './hooks/isPhone'
import PhoneNotice from './components/PhoneNotice'

// The desktop loads as its own file, so phones never download it
const DesktopOS = lazy(() => import('./components/DesktopOS').then(m => ({ default: m.DesktopOS })))

export default function App() {
  // Decided once at load: a phone never turns into a desktop mid-visit
  const [phone] = useState(isPhone)
  if (phone) return <PhoneNotice />

  // The fallback is the boot screen's black, so loading looks like part of the boot
  return (
    <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: 'var(--boot-bg)' }} />}>
      <DesktopOS />
    </Suspense>
  )
}
