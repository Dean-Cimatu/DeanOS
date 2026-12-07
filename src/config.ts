/**
 * Where the Browser app starts. Dean's personal site lives in its own repo;
 * DeanOS moves to os.deancimatu.com. Until the domains move, this URL still
 * serves DeanOS, so the Browser shows DeanOS inside itself.
 */
export const HOME_URL = 'https://deancimatu.com'

export const GITHUB_URL = 'https://github.com/Dean-Cimatu'

export const BOOKMARKS: { label: string; url: string }[] = [
  { label: 'Start', url: 'deanos://start' },
  { label: 'Dean Cimatu', url: HOME_URL },
  { label: 'GitHub', url: GITHUB_URL },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dean-cimatu' },
]

/** The Browser's home: DeanOS's own startpage, drawn by the app */
export const START_URL = 'deanos://start'

/**
 * Hosts (and their subdomains) known to allow being shown inside a frame.
 * Everything else gets the "open in new tab" card, because most sites
 * refuse framing and the browser hides why, so the app can't detect it.
 */
export const FRAMEABLE_HOSTS = ['deancimatu.com', 'example.com']

/** Links on the startpage */
export const START_LINKS: { label: string; url: string; note: string }[] = [
  { label: 'Dean Cimatu', url: HOME_URL, note: 'deancimatu.com' },
  { label: 'GitHub', url: GITHUB_URL, note: 'github.com/Dean-Cimatu' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/dean-cimatu', note: 'linkedin.com/in/dean-cimatu' },
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page', note: 'en.wikipedia.org' },
  { label: 'Hacker News', url: 'https://news.ycombinator.com', note: 'news.ycombinator.com' },
  { label: 'MDN', url: 'https://developer.mozilla.org', note: 'developer.mozilla.org' },
]
