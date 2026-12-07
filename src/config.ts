/**
 * Where the Browser app starts. Dean's personal site lives in its own repo;
 * DeanOS moves to os.deancimatu.com. Until the domains move, this URL still
 * serves DeanOS, so the Browser shows DeanOS inside itself.
 */
export const HOME_URL = 'https://deancimatu.com'

export const GITHUB_URL = 'https://github.com/Dean-Cimatu'

export const BOOKMARKS: { label: string; url: string }[] = [
  { label: 'Dean Cimatu', url: HOME_URL },
  { label: 'GitHub', url: GITHUB_URL },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dean-cimatu' },
]

/**
 * Sites known to refuse being shown in a frame (X-Frame-Options or CSP
 * frame-ancestors). A blocked frame still fires "load", and the browser
 * hides the reason, so the app cannot detect this itself; for these hosts
 * (and their subdomains) it goes straight to the fallback card.
 * Headers checked 2026-12-07.
 */
export const FRAME_BLOCKED_HOSTS = [
  'github.com', 'linkedin.com', 'google.com', 'youtube.com', 'x.com',
  'facebook.com', 'instagram.com', 'reddit.com', 'stackoverflow.com',
  'amazon.co.uk', 'amazon.com', 'wikipedia.org', 'bbc.co.uk',
  'spotify.com', 'duckduckgo.com',
]
