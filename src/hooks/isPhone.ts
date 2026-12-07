/**
 * True on phones: a narrow screen with a touch-first pointer. A narrow
 * desktop browser window is not a phone, so resizing never bounces a
 * desktop visitor away. Checked once, at load.
 */
export function isPhone(): boolean {
  return window.matchMedia('(max-width: 767px) and (pointer: coarse)').matches
}
