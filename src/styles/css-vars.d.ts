import 'react'

// Lets inline styles set custom properties, e.g. style={{ '--bg': '...' }},
// without casting. Used by the hv-* hover classes in interactive.css.
declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined
  }
}
