export interface MobileApp {
  id: string
  name: string
  category: 'portfolio' | 'social' | 'media' | 'utilities' | 'games'
}

export const mobileApps: MobileApp[] = [
  // Portfolio
  { id: 'browser',    name: 'Browser', category: 'portfolio' },
  // Social
  { id: 'linkedin',   name: 'LinkedIn', category: 'social'    },
  { id: 'github',     name: 'GitHub',   category: 'social'    },
  { id: 'mail',       name: 'Mail',  category: 'social'    },
  // Media
  { id: 'photos',     name: 'Photos', category: 'media'     },
  { id: 'music',      name: 'Music', category: 'media'     },
  // Utilities
  { id: 'weather',    name: 'Weather', category: 'utilities' },
  { id: 'files',      name: 'Files', category: 'utilities' },
  { id: 'calculator', name: 'Calculator', category: 'utilities' },
  { id: 'settings',   name: 'Settings', category: 'utilities' },
]

export const dockApps = ['browser', 'music', 'calculator', 'settings']
