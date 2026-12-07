import { lazy, Suspense } from 'react'
import { useMobileDevice } from './hooks/useMobileDevice'

// Each visitor downloads only the tree they see. lazy() makes Vite split
// these into separate files that load on demand.
const DesktopOS = lazy(() => import('./components/DesktopOS').then(m => ({ default: m.DesktopOS })))
const MobileOS = lazy(() => import('./mobile/MobileOS').then(m => ({ default: m.MobileOS })))

export default function App() {
  // getIsMobile() runs synchronously via lazy useState — correct on first render,
  // no flicker. Also prevents both trees from mounting simultaneously, which
  // caused DesktopOS to advance systemStore state and fixed-position mobile
  // elements to escape their display:none parent on iOS Safari.
  const { isMobile } = useMobileDevice()

  // The fallback is the boot screen's black, so loading looks like part of the boot
  return (
    <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: 'var(--boot-bg)' }} />}>
      {isMobile ? <MobileOS /> : <DesktopOS />}
    </Suspense>
  )
}
