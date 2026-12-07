/**
 * The free space windows can use: the desktop between the top bar and the
 * dock, in screen coordinates. Desktop.tsx measures it; maximise, snapping
 * and edge detection read it. `gap` is the margin a tiling window manager
 * leaves around tiled windows (Dean's riced profile uses one; GNOME doesn't).
 */
export interface WorkArea { left: number; top: number; width: number; height: number; gap: number }

let area: WorkArea = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, gap: 0 }

export const getWorkArea = (): WorkArea => area
export const setWorkArea = (next: WorkArea) => { area = next }
