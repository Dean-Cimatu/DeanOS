import { lazy, Suspense } from 'react'
import { MobileExternalApp } from './MobileExternalApp'

// Apps load the first time they're opened
const Calculator = lazy(() => import('../../components/apps/Calculator'))
const MusicPlayer = lazy(() => import('../../components/apps/MusicPlayer'))
const MobileSettings = lazy(() => import('./MobileSettings').then(m => ({ default: m.MobileSettings })))
const MobileBrowserWrapper = lazy(() => import('./MobileBrowserWrapper').then(m => ({ default: m.MobileBrowserWrapper })))
const MobilePhotos = lazy(() => import('./MobilePhotos').then(m => ({ default: m.MobilePhotos })))
const MobileFileBrowser = lazy(() => import('./apps/MobileFileBrowser').then(m => ({ default: m.MobileFileBrowser })))
const MobileWeather = lazy(() => import('./MobileWeather').then(m => ({ default: m.MobileWeather })))

const mobileAppMap: Record<string, React.FC> = {
  browser:    MobileBrowserWrapper,
  calculator: Calculator,
  music:      MusicPlayer,
  settings:   MobileSettings,
  photos:     MobilePhotos,
  files:      MobileFileBrowser,
  weather:    MobileWeather,
  linkedin:   () => (
    <MobileExternalApp
      iconId="linkedin"
      label="LinkedIn"
      url="https://linkedin.com/in/dean-cimatu"
      hint="linkedin.com/in/dean-cimatu"
    />
  ),
  github:     () => (
    <MobileExternalApp
      iconId="github"
      label="GitHub"
      url="https://github.com/Dean-Cimatu"
      hint="github.com/Dean-Cimatu"
    />
  ),
  mail:       () => (
    <MobileExternalApp
      iconId="mail"
      label="Mail"
      url="mailto:hello@deancimatu.com"
      buttonLabel="Compose Email"
      hint="hello@deancimatu.com"
    />
  ),
}

const Fallback = () => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    height: '100%',
    color: 'var(--color-muted)', fontSize: 'var(--text-base)',
    fontFamily: 'var(--font-ui)',
  }}>
    Loading…
  </div>
)

export const MobileAppContent = ({ appId }: { appId: string }) => {
  const Component = mobileAppMap[appId]
  if (!Component) return (
    <div style={{
      padding: 32, color: 'var(--color-muted)', fontSize: 'var(--text-base)',
      fontFamily: 'var(--font-ui)',
    }}>
      App not found: {appId}
    </div>
  )
  return (
    <Suspense fallback={<Fallback />}>
      <Component />
    </Suspense>
  )
}
