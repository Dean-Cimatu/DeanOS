import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { safeStorage } from '../lib/storage'
import type { WallpaperId } from '../lib/wallpaper'

const DEFAULTS = {
  theme: 'dark' as const,
  accentColor: 'var(--color-blue)',
  wallpaper: 'dusk' as WallpaperId,
  fontSize: 'medium' as const,
}

interface SettingsState {
  theme: 'dark' | 'light'
  accentColor: string
  wallpaper: WallpaperId
  fontSize: 'small' | 'medium' | 'large'
  // Actions
  setTheme: (theme: 'dark' | 'light') => void
  setAccentColor: (color: string) => void
  setWallpaper: (wallpaper: WallpaperId) => void
  setFontSize: (size: 'small' | 'medium' | 'large') => void
  reset: () => void
}

export const useSettingsStore = create<SettingsState>()(persist((set) => ({
  ...DEFAULTS,

  setTheme: (theme) => set({ theme }),
  setAccentColor: (accentColor) => set({ accentColor }),
  setWallpaper: (wallpaper) => set({ wallpaper }),
  setFontSize: (fontSize) => set({ fontSize }),
  reset: () => set({ ...DEFAULTS }),
}), {
  name: 'deanos-settings',
  storage: createJSONStorage(() => safeStorage),
}))
