import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { safeStorage } from '../lib/storage'
import { isKnownWallpaper, type WallpaperId } from '../lib/wallpaper'

export type ThemeId = 'calm' | 'synthwave' | 'arcade'

export const THEMES: { id: ThemeId; label: string }[] = [
  { id: 'synthwave', label: 'Synthwave' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'calm', label: 'Calm' },
]

const DEFAULTS = {
  theme: 'synthwave' as ThemeId,
  accentColor: 'var(--color-blue)',
  wallpaper: 'dusk' as WallpaperId,
  fontSize: 'medium' as const,
}

interface SettingsState {
  theme: ThemeId
  accentColor: string
  wallpaper: WallpaperId
  fontSize: 'small' | 'medium' | 'large'
  // Actions
  setTheme: (theme: ThemeId) => void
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
  merge: (saved, current) => {
    const merged = { ...current, ...(saved as Partial<SettingsState>) }
    if (!THEMES.some(t => t.id === merged.theme)) merged.theme = DEFAULTS.theme
    // A photo that has since been removed from the folder falls back too
    if (!isKnownWallpaper(merged.wallpaper)) merged.wallpaper = DEFAULTS.wallpaper
    return merged
  },
}))
