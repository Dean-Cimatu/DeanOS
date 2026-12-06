import { Suspense } from 'react'
import Calculator from '../../components/apps/Calculator'
import MusicPlayer from '../../components/apps/MusicPlayer'
import { MobileSettings } from './MobileSettings'
import { MobileBrowserWrapper } from './MobileBrowserWrapper'
import { MobilePhotos } from './MobilePhotos'
import { MobileExternalApp } from './MobileExternalApp'
import { MobileFileBrowser } from './apps/MobileFileBrowser'
import { MobileWeather } from './MobileWeather'

const mobileAppMap: Record<string, React.FC> = {
  browser:    () => <MobileBrowserWrapper initialPage="/" />,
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
    fontFamily: 'var(--font-mono)',
  }}>
    Loading...
  </div>
)

export const MobileAppContent = ({ appId }: { appId: string }) => {
  const Component = mobileAppMap[appId]
  if (!Component) return (
    <div style={{
      padding: 32, color: 'var(--color-muted)', fontSize: 'var(--text-base)',
      fontFamily: 'var(--font-mono)',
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
