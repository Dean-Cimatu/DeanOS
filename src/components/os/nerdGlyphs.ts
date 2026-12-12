/**
 * Dean's icons: glyphs from Symbols Nerd Font, the icon font nearly every
 * riced bar and terminal prompt uses. Each icon name maps to a codepoint;
 * the comment is the glyph's name in Nerd Fonts' glyphnames.json.
 *
 * The font in src/assets/fonts holds only these glyphs. After adding one
 * here, rebuild it as described in src/assets/fonts/README.md.
 */
export const NERD_GLYPHS: Record<string, number> = {
  // ── Interface ──
  close: 0xf0156,       // md-close
  minimise: 0xf0374,    // md-minus
  maximise: 0xf05af,    // md-window_maximize
  back: 0xf0141,        // md-chevron_left
  forward: 0xf0142,     // md-chevron_right
  up: 0xf0143,          // md-chevron_up
  arrowRight: 0xf0054,  // md-arrow_right
  arrowUp: 0xf005d,     // md-arrow_up
  search: 0xf0349,      // md-magnify
  home: 0xf02dc,        // md-home
  lock: 0xf033e,        // md-lock
  power: 0xf0425,       // md-power
  refresh: 0xf0450,     // md-refresh
  logout: 0xf0343,      // md-logout
  pencil: 0xf03eb,      // md-pencil
  trash: 0xf01b4,       // md-delete
  droplet: 0xf058c,     // md-water
  wind: 0xf059d,        // md-weather_windy
  grid: 0xf0570,        // md-view_grid
  list: 0xf0279,        // md-format_list_bulleted
  info: 0xf02fd,        // md-information_outline
  check: 0xf012c,       // md-check
  pin: 0xf034e,         // md-map_marker
  play: 0xf040a,        // md-play
  pause: 0xf03e4,       // md-pause
  bell: 0xf009a,        // md-bell
  wifi: 0xf05a9,        // md-wifi
  volume: 0xf057e,      // md-volume_high
  mute: 0xf0581,        // md-volume_off
  link: 0xf0337,        // md-link
  external: 0xf03cc,    // md-open_in_new

  // ── Weather ──
  sun: 0xf0599,         // md-weather_sunny
  cloud: 0xf0590,       // md-weather_cloudy
  weather: 0xf0595,     // md-weather_partly_cloudy
  fog: 0xf0591,         // md-weather_fog
  rain: 0xf0597,        // md-weather_rainy
  snow: 0xf0598,        // md-weather_snowy
  storm: 0xf0593,       // md-weather_lightning
  thermometer: 0xf050f, // md-thermometer

  // ── Apps and files ──
  browser: 0xf059f,     // md-web
  terminal: 0xf018d,    // md-console
  folder: 0xf024b,      // md-folder
  files: 0xf024b,       // md-folder
  settings: 0xf0493,    // md-cog
  music: 0xf075a,       // md-music
  photos: 0xf02e9,      // md-image
  calculator: 0xf00ec,  // md-calculator
  games: 0xf0297,       // md-gamepad_variant
  code: 0xf0169,        // md-code_braces
  document: 0xf09ee,    // md-file_document_outline
  resume: 0xf073b,      // md-file_account
  about: 0xf0004,       // md-account
  projects: 0xf00d6,    // md-briefcase
  mail: 0xf01ee,        // md-email
  picoracer: 0xf07ac,   // md-car_sports
  roguesurvivor: 0xf04e5, // md-sword
  linkedin: 0xf033b,    // md-linkedin
  github: 0xf02a4,      // md-github
  help: 0xf02fd,        // md-information_outline

  // ── Logos ──
  tux: 0xf31a,          // linux-tux
}

/** Battery glyphs from empty to full, one for every 10%. */
export const BATTERY_GLYPHS = [
  0xf008e, // md-battery_outline
  0xf007a, 0xf007b, 0xf007c, 0xf007d, 0xf007e, // md-battery_10 to md-battery_50
  0xf007f, 0xf0080, 0xf0081, 0xf0082,          // md-battery_60 to md-battery_90
  0xf0079, // md-battery
]
