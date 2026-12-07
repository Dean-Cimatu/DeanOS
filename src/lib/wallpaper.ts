import type { CSSProperties } from 'react'

/**
 * Wallpapers: Dean's photos, or smooth gradients drawn from the profile's
 * --wall-* tokens. Gradients are plain CSS, so they follow the profile's
 * colours with no repainting and stay sharp at any screen size.
 */

type PaintedId = 'dusk' | 'glow' | 'plain'
/** A painted wallpaper, or one of Dean's photos ("photo:<file name>") */
export type WallpaperId = PaintedId | `photo:${string}`

// Dean's photos: every image in src/assets/wallpapers, found at build time.
// Vite gives each file a hashed URL, so a new photo needs no code change.
const photoFiles = import.meta.glob('../assets/wallpapers/*.{jpg,jpeg,png,JPG,JPEG,PNG}', {
  eager: true, query: '?url', import: 'default',
}) as Record<string, string>

const PHOTOS = Object.entries(photoFiles).map(([file, url]) => {
  const name = file.split('/').pop()!.replace(/\.[^.]+$/, '')
  const label = name.replace(/[-_]+/g, ' ').replace(/^./, c => c.toUpperCase())
  return { id: `photo:${name}` as WallpaperId, label, url }
}).sort((a, b) => a.label.localeCompare(b.label))

const photoUrl = (id: WallpaperId) => PHOTOS.find(p => p.id === id)?.url

// Each gradient is layered: a soft light source over a base fade
const GRADIENTS: Record<PaintedId, string> = {
  // Deep sky fading to a lighter horizon, lit from below
  dusk: [
    'radial-gradient(120% 60% at 50% 110%, var(--wall-4) 0%, transparent 70%)',
    'linear-gradient(180deg, var(--wall-0) 0%, var(--wall-1) 45%, var(--wall-2) 80%, var(--wall-3) 100%)',
  ].join(', '),
  // A soft pool of light rising from the bottom centre
  glow: [
    'radial-gradient(70% 55% at 50% 105%, var(--wall-3) 0%, transparent 100%)',
    'radial-gradient(110% 90% at 50% 110%, var(--wall-2) 0%, transparent 100%)',
    'linear-gradient(180deg, var(--wall-0), var(--wall-1))',
  ].join(', '),
  // Nearly flat, with the faintest lift towards the bottom
  plain: 'linear-gradient(180deg, var(--wall-1) 0%, var(--wall-1) 40%, var(--wall-2) 140%)',
}

const style = (id: WallpaperId): CSSProperties => {
  const photo = photoUrl(id)
  return photo
    ? { backgroundColor: 'var(--color-bg)', backgroundImage: `url(${photo})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { backgroundColor: 'var(--wall-1)', backgroundImage: GRADIENTS[id as PaintedId] ?? GRADIENTS.dusk }
}

export const WALLPAPER_OPTIONS: { id: WallpaperId; label: string; style: CSSProperties }[] = [
  ...PHOTOS.map(p => ({ id: p.id, label: p.label, style: style(p.id) })),
  { id: 'dusk', label: 'Dusk', style: style('dusk') },
  { id: 'glow', label: 'Glow', style: style('glow') },
  { id: 'plain', label: 'Plain', style: style('plain') },
]

export const isKnownWallpaper = (id: string) => WALLPAPER_OPTIONS.some(o => o.id === id)

/** Background styles for a full-screen wallpaper. */
export function useWallpaper(id: WallpaperId): CSSProperties {
  return style(id)
}
