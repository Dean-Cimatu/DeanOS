import type { StateStorage } from 'zustand/middleware'

/**
 * localStorage that never throws. It can throw in private browsing, when
 * storage is full, or when the site's data is blocked; DeanOS should then
 * simply forget things, not crash.
 */
export const safeStorage: StateStorage = {
  getItem: name => {
    try { return localStorage.getItem(name) } catch { return null }
  },
  setItem: (name, value) => {
    try { localStorage.setItem(name, value) } catch { /* storage unavailable: skip saving */ }
  },
  removeItem: name => {
    try { localStorage.removeItem(name) } catch { /* storage unavailable: nothing to remove */ }
  },
}
