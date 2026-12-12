import { HOME_URL, GITHUB_URL } from '../config'
import { APP_REGISTRY, type AppCategory } from './appRegistry'
import { desktopFiles } from './desktopFiles'

/** One thing a menu can open: an app, or the Browser at a page. */
export interface AppEntry {
  id: string
  name: string
  iconId: string
  /** Registry id of the app that opens this entry */
  appId: string
  category: AppCategory
  description: string
  initialPage?: string
  aliases?: string[]
}

// Every listed app from the registry, plus two portfolio shortcuts that
// open the Browser at a page. Guest's start menu and Dean's launcher
// both list these.
export const ALL_APPS: AppEntry[] = [
  ...APP_REGISTRY.filter(a => !a.hidden).map(a => ({
    id: a.id, name: a.name, iconId: a.iconId, appId: a.id, category: a.category, description: a.description, aliases: a.aliases,
  })),
  { id: 'about',    name: 'About me', iconId: 'about',    appId: 'browser', category: 'portfolio', description: 'Dean\'s personal site', initialPage: HOME_URL },
  { id: 'projects', name: 'Projects', iconId: 'projects', appId: 'browser', category: 'portfolio', description: 'Dean\'s code on GitHub', initialPage: GITHUB_URL },
]

/** Desktop files, which show up in search too */
export const FILE_ENTRIES = desktopFiles.filter(f => f.type === 'file')
