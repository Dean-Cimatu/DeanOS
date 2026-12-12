import type { ReactNode } from 'react'
import { Link } from './ui'
import { safeHref, type Open } from './api'

/**
 * Enough Markdown for a README: headings, paragraphs, lists, quotes, code
 * blocks, rules, and inline code, bold, italics and links. Everything is
 * built as React elements; raw HTML in the file is reduced to its text.
 * Images are left out (most README images are badges).
 */
export function Markdown({ source, base, onOpen }: { source: string; base: string; onOpen: Open }) {
  const lines = source.replace(/\r\n?/g, '\n')
    // Badges (an image inside a link) and other images are left out
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  const inline = (text: string) => renderInline(stripHtml(text), base, onOpen)

  while (i < lines.length) {
    const line = lines[i]
    const fence = /^\s*(```|~~~)/.exec(line)
    if (fence) {
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) code.push(lines[i++])
      i++
      blocks.push(
        <pre key={blocks.length} style={{ overflowX: 'auto', background: 'var(--color-surface)', padding: 12, borderRadius: 'var(--radius-control)', fontSize: 'var(--text-sm)' }}>
          <code style={{ fontFamily: 'var(--font-mono)' }}>{code.join('\n')}</code>
        </pre>,
      )
      continue
    }
    const heading = /^(#{1,6})\s+(.*?)\s*#*$/.exec(line)
    if (heading) {
      const level = heading[1].length
      const size = ['var(--text-2xl)', 'var(--text-xl)', 'var(--text-lg)'][level - 1] ?? 'var(--text-md)'
      const Tag = `h${Math.min(level + 1, 6)}` as 'h2'
      blocks.push(<Tag key={blocks.length} style={{ fontFamily: 'var(--font-chrome)', fontSize: size, fontWeight: 600, margin: '20px 0 6px' }}>{inline(heading[2])}</Tag>)
      i++
      continue
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push(<hr key={blocks.length} style={{ border: 0, borderTop: '1px solid var(--color-raised)', margin: '16px 0' }} />)
      i++
      continue
    }
    const listItem = /^\s*([-*+]|\d+[.)])\s+/
    if (listItem.test(line)) {
      const ordered = /^\s*\d/.test(line)
      const items: string[] = []
      while (i < lines.length && listItem.test(lines[i])) {
        let item = lines[i++].replace(listItem, '')
        // Wrapped continuation lines belong to the same item
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !listItem.test(lines[i])) item += ' ' + lines[i++].trim()
        items.push(item)
      }
      const List = ordered ? 'ol' : 'ul'
      blocks.push(<List key={blocks.length} style={{ margin: '0 0 12px', paddingLeft: '1.5em' }}>{items.map((t, k) => <li key={k}>{inline(t.replace(/^\[[ xX]\]\s*/, ''))}</li>)}</List>)
      continue
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = []
      while (i < lines.length && /^\s*>/.test(lines[i])) quote.push(lines[i++].replace(/^\s*>\s?/, ''))
      blocks.push(<blockquote key={blocks.length} style={{ margin: '0 0 12px', paddingLeft: 12, borderLeft: '3px solid var(--color-raised)', color: 'var(--color-muted)' }}>{inline(quote.join(' '))}</blockquote>)
      continue
    }
    if (!line.trim()) { i++; continue }
    // A paragraph runs until a blank line or another kind of block
    const para: string[] = []
    while (i < lines.length && lines[i].trim() && !/^\s*(```|~~~|#{1,6}\s|>|([-*+]|\d+[.)])\s)/.test(lines[i])) para.push(lines[i++].trim())
    const text = para.join(' ')
    if (stripHtml(text).trim()) blocks.push(<p key={blocks.length} style={{ margin: '0 0 12px' }}>{inline(text)}</p>)
  }
  return <>{blocks}</>
}

/** Raw HTML tags dropped, their text kept. Entities decoded. */
function stripHtml(text: string): string {
  if (!/[<&]/.test(text)) return text
  return (new DOMParser().parseFromString(text.replace(/!\[[^\]]*\]\([^)]*\)/g, ''), 'text/html').body.textContent ?? '')
}

/** Inline code, links, bold and italics, in that order of precedence */
function renderInline(text: string, base: string, onOpen: Open): ReactNode[] {
  const out: ReactNode[] = []
  const re = /`([^`]+)`|!\[[^\]]*\]\([^)]*\)|\[([^\]]+)\]\(([^)\s]+)[^)]*\)|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*]+)\*|_([^_]+)_/g
  let last = 0
  for (let m; (m = re.exec(text));) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = out.length
    if (m[1]) out.push(<code key={k} style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9em', background: 'var(--color-surface)', padding: '1px 4px', borderRadius: 4 }}>{m[1]}</code>)
    else if (m[2]) {
      const href = safeHref(m[3], base)
      out.push(href ? <Link key={k} href={href} onOpen={onOpen}>{renderInline(m[2], base, onOpen)}</Link> : m[2])
    }
    else if (m[4] || m[5]) out.push(<strong key={k}>{renderInline(m[4] ?? m[5], base, onOpen)}</strong>)
    else if (m[6] || m[7]) out.push(<em key={k}>{renderInline(m[6] ?? m[7], base, onOpen)}</em>)
    // images (the remaining alternative) are dropped
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
