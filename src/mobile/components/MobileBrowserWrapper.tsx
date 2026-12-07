import BrowserApp from '../../components/apps/BrowserApp'

// The page scrolls inside its own frame, so the wrapper only fills the space
export const MobileBrowserWrapper = () => (
  <div style={{ height: '100%' }}>
    <BrowserApp />
  </div>
)
