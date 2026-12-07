import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { safeStorage } from '../lib/storage'
import { appForWindow } from '../data/appRegistry'
import { getWorkArea } from '../lib/workArea'

export type WindowState = {
  id: string
  title: string
  x: number
  y: number
  width: number
  height: number
  zIndex: number
  minimised: boolean
  maximised: boolean
  /** Snapped to the left or right half of the screen */
  snapped?: 'left' | 'right'
  /** Where the window goes back to when un-maximised or un-snapped */
  preMaxX: number
  preMaxY: number
  preMaxWidth: number
  preMaxHeight: number
  /** Browser: the URL to open. File viewer: the filename. */
  initialPage?: string
}

export type Geometry = { x: number; y: number; width: number; height: number }

type StoreType = {
  windows: Record<string, WindowState>
  nextZIndex: number
  /** Last free-floating position and size of each app, kept across reloads */
  remembered: Record<string, Geometry>
  openWindow(window: WindowState): void
  closeWindow(id: string): void
  focusWindow(id: string): void
  moveWindow(id: string, x: number, y: number): void
  updateWindowSize(id: string, width: number, height: number): void
  minimiseWindow(id: string): void
  maximiseWindow(id: string): void
  snapWindow(id: string, side: 'left' | 'right'): void
  /** Back to the free-floating size, if maximised or snapped */
  restoreWindow(id: string): void
  /** Save a window's position for next time (after a drag or resize) */
  rememberWindow(id: string): void
}


const isTiled = (w: WindowState) => w.maximised || !!w.snapped

/** The window's free-floating geometry, even while maximised or snapped. */
const floating = (w: WindowState): Geometry =>
  isTiled(w)
    ? { x: w.preMaxX, y: w.preMaxY, width: w.preMaxWidth, height: w.preMaxHeight }
    : { x: w.x, y: w.y, width: w.width, height: w.height }

const update = (state: StoreType, id: string, patch: Partial<WindowState>) =>
  state.windows[id] ? { windows: { ...state.windows, [id]: { ...state.windows[id], ...patch } } } : {}

const remember = (state: StoreType, id: string) => {
  const w = state.windows[id]
  const app = appForWindow(id)
  return w && app ? { remembered: { ...state.remembered, [app.id]: floating(w) } } : {}
}

export const useWindowStore = create<StoreType>()(persist((set) => ({
  windows: {},
  nextZIndex: 1,
  remembered: {},

  openWindow: (window) => set((state) => ({
    windows: { ...state.windows, [window.id]: { ...window, zIndex: state.nextZIndex } },
    nextZIndex: state.nextZIndex + 1,
  })),

  closeWindow: (id) => set((state) => {
    const rest = { ...state.windows }
    delete rest[id]
    return { ...remember(state, id), windows: rest }
  }),

  // Focusing also restores a minimised window, otherwise it could never come back
  focusWindow: (id) => set((state) => ({
    ...update(state, id, { zIndex: state.nextZIndex, minimised: false }),
    nextZIndex: state.nextZIndex + 1,
  })),

  moveWindow: (id, x, y) => set((state) => update(state, id, { x, y })),

  updateWindowSize: (id, width, height) => set((state) => update(state, id, { width, height })),

  minimiseWindow: (id) => set((state) => update(state, id, { minimised: !state.windows[id]?.minimised })),

  maximiseWindow: (id) => set((state) => {
    const w = state.windows[id]
    if (!w) return {}
    if (w.maximised) {
      return update(state, id, { maximised: false, snapped: undefined, ...floating(w) })
    }
    const f = floating(w)
    const { width, height, gap } = getWorkArea()
    return update(state, id, {
      maximised: true, snapped: undefined,
      x: gap, y: gap, width: width - gap * 2, height: height - gap * 2,
      preMaxX: f.x, preMaxY: f.y, preMaxWidth: f.width, preMaxHeight: f.height,
    })
  }),

  snapWindow: (id, side) => set((state) => {
    const w = state.windows[id]
    if (!w) return {}
    const f = floating(w)
    const { width, height, gap } = getWorkArea()
    // Two halves with the tiling gap around and between them
    const half = Math.floor((width - gap * 3) / 2)
    return update(state, id, {
      maximised: false, snapped: side,
      x: side === 'left' ? gap : gap * 2 + half, y: gap,
      width: side === 'left' ? half : width - gap * 3 - half,
      height: height - gap * 2,
      preMaxX: f.x, preMaxY: f.y, preMaxWidth: f.width, preMaxHeight: f.height,
    })
  }),

  restoreWindow: (id) => set((state) => {
    const w = state.windows[id]
    if (!w || !isTiled(w)) return {}
    return update(state, id, { maximised: false, snapped: undefined, ...floating(w) })
  }),

  rememberWindow: (id) => set((state) => remember(state, id)),
}), {
  name: 'deanos-windows',
  storage: createJSONStorage(() => safeStorage),
  // Only window positions persist. Open windows reset on reload, because
  // a reload replays the boot and login anyway.
  partialize: (state) => ({ remembered: state.remembered }),
}))
