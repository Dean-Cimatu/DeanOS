import { START_URL } from '../config'

/**
 * Turn whatever was typed into a web address, or null if it isn't one.
 * Only http and https are allowed: a javascript: or data: URL would run
 * code inside DeanOS.
 */
export function toUrl(input: string): string | null {
  const text = input.trim()
  if (text === START_URL) return START_URL
  if (!text || /\s/.test(text)) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null
    return url.href
  } catch {
    return null
  }
}
