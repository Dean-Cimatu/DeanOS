import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { safeStorage } from '../lib/storage'
import { isKnownWallpaper, type WallpaperId } from '../lib/wallpaper'

const DEFAULTS = {
  wallpaper: 'dusk' as WallpaperId,
  fontSize: 'medium' as const,
}

interface SettingsState {
  wallpaper: WallpaperId
  fontSize: 'small' | 'medium' | 'large'
  // Actions
  setWallpaper: (wallpaper: WallpaperId) => void
  setFontSize: (size: 'small' | 'medium' | 'large') => void
  reset: () => void
}

export const useSettingsStore = create<SettingsState>()(persist((set) => ({
  ...DEFAULTS,

  setWallpaper: (wallpaper) => set({ wallpaper }),
  setFontSize: (fontSize) => set({ fontSize }),
  reset: () => set({ ...DEFAULTS }),
}), {
  name: 'deanos-settings',
  storage: createJSONStorage(() => safeStorage),
  merge: (saved, current) => {
    const merged = { ...current, ...(saved as Partial<SettingsState>) }
    // A photo that has since been removed from the folder falls back too
    if (!isKnownWallpaper(merged.wallpaper)) merged.wallpaper = DEFAULTS.wallpaper
    return merged
  },
}))
