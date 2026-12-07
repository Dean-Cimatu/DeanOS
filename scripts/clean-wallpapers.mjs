// Prepare Dean's photos in src/assets/wallpapers for a PUBLIC repo.
//
//   npm run wallpapers          clean every photo in place
//   node scripts/...  --check   fail if any photo still has metadata (run by lint)
//
// Phone photos carry hidden metadata, usually including the GPS position
// where they were taken. This removes it. It also bakes in rotation first,
// because phones often store "this photo is sideways" as metadata, and
// shrinks big photos so the site stays quick. No dependencies: JPEG and PNG
// are parsed directly; rotating and resizing use macOS's built-in `sips`.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const DIR = path.resolve('src/assets/wallpapers')
const MAX_SIDE = 2560
const check = process.argv.includes('--check')
const hasSips = (() => { try { execFileSync('which', ['sips'], { stdio: 'ignore' }); return true } catch { return false } })()

// ── JPEG ─────────────────────────────────────────────────────────────────
// A JPEG is a list of segments. APP1 holds EXIF (incl. GPS) and XMP, APP13
// holds IPTC; both go. Everything from the image data (SOS) on is kept.
function jpegSegments(buf) {
  const segs = []
  let i = 2
  while (i < buf.length) {
    if (buf[i] !== 0xff) throw new Error('not a valid JPEG')
    const marker = buf[i + 1]
    if (marker === 0xda) { segs.push({ marker, start: i, end: buf.length }); break }
    const len = buf.readUInt16BE(i + 2)
    segs.push({ marker, start: i, end: i + 2 + len })
    i += 2 + len
  }
  return segs
}
const isMeta = m => m === 0xe1 || m === 0xed

/** EXIF orientation (1 = upright), or 1 if there's none. */
function jpegOrientation(buf) {
  for (const s of jpegSegments(buf)) {
    if (s.marker !== 0xe1 || buf.toString('latin1', s.start + 4, s.start + 8) !== 'Exif') continue
    const t = s.start + 10
    const le = buf.toString('latin1', t, t + 2) === 'II'
    const u16 = o => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o))
    const u32 = o => (le ? buf.readUInt32LE(o) : buf.readUInt32BE(o))
    const ifd = t + u32(t + 4)
    for (let k = 0; k < u16(ifd); k++) {
      const e = ifd + 2 + k * 12
      if (u16(e) === 0x0112) return u16(e + 8)
    }
  }
  return 1
}

function stripJpeg(buf) {
  const keep = jpegSegments(buf).filter(s => !isMeta(s.marker))
  return Buffer.concat([buf.subarray(0, 2), ...keep.map(s => buf.subarray(s.start, s.end))])
}

// ── PNG ──────────────────────────────────────────────────────────────────
const PNG_META = new Set(['eXIf', 'tEXt', 'iTXt', 'zTXt', 'tIME'])
function pngChunks(buf) {
  const chunks = []
  let i = 8
  while (i < buf.length) {
    const len = buf.readUInt32BE(i)
    chunks.push({ type: buf.toString('latin1', i + 4, i + 8), start: i, end: i + 12 + len })
    i += 12 + len
  }
  return chunks
}
function stripPng(buf) {
  const keep = pngChunks(buf).filter(c => !PNG_META.has(c.type))
  return Buffer.concat([buf.subarray(0, 8), ...keep.map(c => buf.subarray(c.start, c.end))])
}

// ── Run ──────────────────────────────────────────────────────────────────
const ROTATE = { 3: 180, 6: 90, 8: 270 }
let problems = 0
const files = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => !f.startsWith('.') && f !== 'README.md') : []

for (const name of files) {
  const file = path.join(DIR, name)
  const ext = path.extname(name).toLowerCase()
  if (!['.jpg', '.jpeg', '.png'].includes(ext)) {
    console.log(`✗ ${name}: only JPEG and PNG are supported. Export it as JPEG (e.g. from Photos or Preview).`)
    problems++
    continue
  }
  let buf = fs.readFileSync(file)
  const isJpeg = ext !== '.png'
  const dirty = isJpeg
    ? jpegSegments(buf).some(s => isMeta(s.marker))
    : pngChunks(buf).some(c => PNG_META.has(c.type))

  if (check) {
    if (dirty) { console.log(`✗ ${name} still has metadata (maybe location). Run: npm run wallpapers`); problems++ }
    continue
  }

  if (hasSips) {
    // Bake in rotation before the metadata that describes it is removed
    const turn = isJpeg ? ROTATE[jpegOrientation(buf)] : undefined
    if (turn) execFileSync('sips', ['-r', String(turn), file], { stdio: 'ignore' })
    execFileSync('sips', ['-Z', String(MAX_SIDE), file], { stdio: 'ignore' })
    buf = fs.readFileSync(file)
  } else if (isJpeg && jpegOrientation(buf) !== 1) {
    console.log(`! ${name} relies on rotation metadata and may show sideways. Rotate it in an image editor and save again.`)
  }
  fs.writeFileSync(file, isJpeg ? stripJpeg(buf) : stripPng(buf))
  console.log(`✓ ${name} cleaned (${Math.round(fs.statSync(file).size / 1024)} KB)`)
}

if (!files.length) console.log('No wallpapers yet. Drop JPEG or PNG photos into src/assets/wallpapers.')
if (problems) process.exit(1)
