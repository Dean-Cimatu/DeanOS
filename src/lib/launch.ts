import { useWindowStore } from '../store/windowStore'
import { APP_REGISTRY } from '../data/appRegistry'
import type { DesktopFile } from '../data/desktopFiles'

interface OpenOptions {
  /** Browser: the URL. File viewer: the filename. */
  initialPage?: string
  /** Window title, if not the app's name (e.g. the file being viewed) */
  title?: string
  /** One window per key, e.g. one viewer per file */
  key?: string
}

/**
 * Open any app from the registry. Returns false if the app id is unknown.
 * Single-window apps (and keyed windows) come to the front if already open.
 */
export function openApp(appId: string, opts: OpenOptions = {}): boolean {
  const app = APP_REGISTRY.find(a => a.id === appId)
  if (!app) return false

  if (app.externalUrl) {
    window.open(app.externalUrl, '_blank', 'noopener,noreferrer')
    return true
  }

  const ws = useWindowStore.getState()
  const id = app.singleton ? app.id
    : opts.key ? `${app.id}-${opts.key}`
    : `${app.id}-${Date.now()}`

  if (ws.windows[id]) {
    ws.focusWindow(id)
    return true
  }

  // Reopen where the app was last left; otherwise cascade new windows so
  // they don't stack exactly on top of each other. Either way, fit the screen.
  const n = Object.keys(ws.windows).length
  const last = ws.remembered[app.id]
  const width = Math.min(last?.width ?? app.size.width, window.innerWidth - 40)
  const height = Math.min(last?.height ?? app.size.height, window.innerHeight - 80)
  const x = Math.max(0, Math.min(last?.x ?? 80 + (n % 6) * 32, window.innerWidth - width - 20))
  const y = Math.max(0, Math.min(last?.y ?? 48 + (n % 6) * 32, window.innerHeight - height - 60))

  ws.openWindow({
    id,
    title: opts.title ?? app.name,
    x, y, width, height,
    zIndex: 1, minimised: false, maximised: false,
    preMaxX: x, preMaxY: y, preMaxWidth: width, preMaxHeight: height,
    initialPage: opts.initialPage,
  })
  return true
}

/** Open a desktop file or shortcut with the app it belongs to. */
export function openDesktopFile(file: DesktopFile) {
  if (file.appId === 'fileviewer') {
    const filename = file.initialPage ?? file.name
    openApp('fileviewer', { key: filename, title: filename, initialPage: filename })
  } else if (file.appId === 'coderunner') {
    openApp('coderunner', { title: file.name })
  } else {
    openApp(file.appId, { initialPage: file.initialPage })
  }
}
