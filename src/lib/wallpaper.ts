import { useMemo, useState, type CSSProperties } from 'react'
import { resolveToken } from '../styles/color'
import { useSystemStore } from '../store/systemStore'

/**
 * Dithered pixel-art wallpapers, painted from the palette tokens.
 *
 * Each wallpaper is a function giving a brightness from 0 to 1 for every
 * pixel. Ordered (Bayer) dithering turns that smooth value into a pattern of
 * the neighbouring palette tones, which is how old consoles faked gradients
 * with only a few colours. The image is painted small and scaled up with
 * `image-rendering: pixelated`, so each wallpaper pixel is a crisp block.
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

export const WALLPAPER_OPTIONS: { id: WallpaperId; label: string; preview: () => string }[] = [
  ...PHOTOS.map(p => ({ id: p.id, label: p.label, preview: () => p.url })),
  { id: 'dusk', label: 'Dusk', preview: () => renderWallpaper('dusk', 240, 160, 2) },
  { id: 'glow', label: 'Glow', preview: () => renderWallpaper('glow', 240, 160, 2) },
  { id: 'plain', label: 'Plain', preview: () => renderWallpaper('plain', 240, 160, 2) },
]

export const isKnownWallpaper = (id: string) => WALLPAPER_OPTIONS.some(o => o.id === id)

// Thresholds for a 4x4 ordered dither
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

/** Screen pixels per wallpaper pixel. */
const PIXEL = 3

type Paint = { ramp: string[]; tone: (x: number, y: number) => number; dots?: string }

const clamp = (v: number) => Math.min(1, Math.max(0, v))

const PAINTS: Record<PaintedId, Paint> = {
  // Dark sky fading to a lighter horizon at the bottom
  dusk: {
    ramp: ['--wall-0', '--wall-1', '--wall-2', '--wall-3', '--wall-4'],
    tone: (_x, y) => Math.pow(y, 1.8) * 0.98,
  },
  // A soft pool of light rising from the bottom centre
  glow: {
    ramp: ['--wall-1', '--wall-2', '--wall-3', '--wall-4'],
    tone: (x, y) => {
      const dx = (x - 0.5) * 1.4
      const dy = y - 1.1
      return clamp(1 - Math.sqrt(dx * dx + dy * dy) / 0.95) ** 1.3
    },
  },
  // Flat background with a sparse grid of pixel dots
  plain: {
    ramp: ['--wall-1'],
    tone: () => 0,
    dots: '--wall-dot',
  },
}

function rgb(token: string): [number, number, number] {
  const hex = resolveToken(token).replace('#', '')
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
}

const cache = new Map<string, string>()

/** Paint a wallpaper for a viewport of `width` x `height` and return it as a data URL. */
export function renderWallpaper(id: PaintedId, width: number, height: number, pixel = PIXEL, theme = ''): string {
  const w = Math.max(1, Math.ceil(width / pixel))
  const h = Math.max(1, Math.ceil(height / pixel))
  const paint = PAINTS[id] ?? PAINTS.dusk
  const ramp = paint.ramp.map(rgb)
  const dot = paint.dots ? rgb(paint.dots) : null
  // The colours are part of the key, so switching theme repaints
  const key = `${theme}:${id}:${w}x${h}:${ramp.join('|')}:${dot}`
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(w, h)

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const scaled = paint.tone(x / w, y / h) * (ramp.length - 1)
      const lower = Math.floor(scaled)
      const threshold = (BAYER[y & 3][x & 3] + 0.5) / 16
      let c = ramp[Math.min(ramp.length - 1, scaled - lower > threshold ? lower + 1 : lower)]
      if (dot && x % 8 === 4 && y % 8 === 4) c = dot
      const i = (y * w + x) * 4
      img.data[i] = c[0]
      img.data[i + 1] = c[1]
      img.data[i + 2] = c[2]
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  const url = canvas.toDataURL()
  cache.set(key, url)
  return url
}

/** Background styles for a full-screen wallpaper. */
export function useWallpaper(id: WallpaperId): CSSProperties {
  // Painted once for the viewport size at mount; `cover` handles later resizes
  const [size] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  // Repaint when the profile changes, since the colours come from it
  const theme = useSystemStore(s => s.profile) ?? ''
  const photo = photoUrl(id)
  const url = useMemo(
    () => photo ?? renderWallpaper(id as PaintedId, size.w, size.h, PIXEL, theme),
    [photo, id, size, theme])
  return {
    backgroundColor: 'var(--color-bg)',
    backgroundImage: `url(${url})`,
    backgroundSize: 'cover',
    // Photos are centred and smooth; painted pixel art stays crisp
    backgroundPosition: photo ? 'center' : 'center bottom',
    imageRendering: photo ? 'auto' : 'pixelated',
  }
}
