import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { FILE_CONTENTS } from '../../../data/fileContents'
import { AppIcon } from '../../../components/os/AppIcon'
import { PixelIcon } from '../../../components/os/PixelIcon'

// ── Data ─────────────────────────────────────────────────────────────────────

interface FileEntry  { name: string; key: string; icon: string }
interface FolderEntry { name: string; icon: string; files: FileEntry[] }

const fileFolders: FolderEntry[] = [
  {
    name: 'DeanOS', icon: 'folder',
    files: [{ name: 'DeanOS.md', key: 'DeanOS.md', icon: 'document' }],
  },
  {
    name: 'StudyBuddy', icon: 'folder',
    files: [{ name: 'StudyBuddy.md', key: 'StudyBuddy.md', icon: 'document' }],
  },
  {
    name: 'DesignPatternCLI', icon: 'folder',
    files: [{ name: 'DesignPatternCLI.md', key: 'DesignPatternCLI.md', icon: 'document' }],
  },
  {
    name: 'Resume', icon: 'folder',
    files: [{ name: 'resume.txt', key: 'resume.txt', icon: 'document' }],
  },
]

// ── View type ─────────────────────────────────────────────────────────────────

type View =
  | { type: 'folders' }
  | { type: 'files'; folder: FolderEntry }
  | { type: 'reader'; file: FileEntry; folder: FolderEntry }

// ── Font sizes ────────────────────────────────────────────────────────────────

// Reader text sizes. Each step picks sizes from the shared type scale.
const FONT_SIZES = {
  sm:   { h1: 'var(--text-xl)',  h2: 'var(--text-lg)', h3: 'var(--text-md)', body: 'var(--text-base)', code: 'var(--text-sm)' },
  base: { h1: 'var(--text-2xl)', h2: 'var(--text-xl)', h3: 'var(--text-lg)', body: 'var(--text-md)',  code: 'var(--text-base)' },
  lg:   { h1: 'var(--text-3xl)', h2: 'var(--text-2xl)', h3: 'var(--text-xl)', body: 'var(--text-lg)', code: 'var(--text-md)' },
} as const
type FontSize = keyof typeof FONT_SIZES

// ── Markdown component map ────────────────────────────────────────────────────

function makeComponents(fontSize: FontSize): Components {
  const base = FONT_SIZES[fontSize]
  return {
    h1: ({ children }) => (
      <h1 style={{ color: 'var(--color-blue)', fontSize: base.h1, fontWeight: 700, margin: '8px 0 16px', lineHeight: 1.25 }}>
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 style={{ color: 'var(--color-text)', fontSize: base.h2, fontWeight: 700, margin: '24px 0 10px', lineHeight: 1.3 }}>
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 style={{ color: 'var(--color-text)', fontSize: base.h3, fontWeight: 600, margin: '16px 0 6px' }}>
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p style={{ color: 'var(--color-muted)', fontSize: base.body, lineHeight: 1.7, margin: '0 0 12px' }}>
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul style={{ color: 'var(--color-muted)', paddingLeft: 20, margin: '0 0 12px' }}>{children}</ul>
    ),
    ol: ({ children }) => (
      <ol style={{ color: 'var(--color-muted)', paddingLeft: 20, margin: '0 0 12px' }}>{children}</ol>
    ),
    li: ({ children }) => (
      <li style={{ color: 'var(--color-muted)', fontSize: base.body, lineHeight: 1.6, marginBottom: 4 }}>
        {children}
      </li>
    ),
    code: ({ children, className }) => {
      const isBlock = className?.startsWith('language-')
      if (isBlock) {
        return (
          <code style={{
            display: 'block',
            background: 'var(--color-raised)', color: 'var(--color-green)',
            fontSize: base.code, fontFamily: 'var(--font-mono)',
            padding: '12px 14px', borderRadius: 'var(--radius-window)',
            overflowX: 'auto', lineHeight: 1.6,
          }}>
            {children}
          </code>
        )
      }
      return (
        <code style={{
          background: 'var(--color-raised)', color: 'var(--color-green)',
          fontSize: base.code, fontFamily: 'var(--font-mono)',
          padding: '2px 6px', borderRadius: 'var(--radius-control)',
        }}>
          {children}
        </code>
      )
    },
    pre: ({ children }) => (
      <pre style={{
        background: 'var(--color-raised)', borderRadius: 'var(--radius-window)',
        padding: '12px 14px', overflowX: 'auto',
        margin: '0 0 16px',
        border: '1px solid var(--color-raised)',
      }}>
        {children}
      </pre>
    ),
    strong: ({ children }) => (
      <strong style={{ color: 'var(--color-text)', fontWeight: 600 }}>{children}</strong>
    ),
    em: ({ children }) => (
      <em style={{ color: 'var(--color-text)', fontStyle: 'italic' }}>{children}</em>
    ),
    hr: () => (
      <hr style={{ border: 'none', borderTop: '1px solid var(--color-raised)', margin: '20px 0' }} />
    ),
    a: ({ children, href }) => (
      <a href={href} target="_blank" rel="noopener noreferrer"
        style={{ color: 'var(--color-blue)', textDecoration: 'underline' }}>
        {children}
      </a>
    ),
  }
}

// ── Row components ────────────────────────────────────────────────────────────

const Row = ({
  icon, title, sub, onTap, index,
}: { icon: string; title: string; sub?: string; onTap: () => void; index: number }) => (
  <motion.button
    type="button"
    className="btn-reset"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.06, type: 'spring', stiffness: 360, damping: 28 }}
    onClick={onTap}
    style={{
      width: '100%', textAlign: 'left',
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 16px',
      background: 'var(--color-raised)',
      borderRadius: 'var(--radius-window)', border: '1px solid var(--color-raised)',
      cursor: 'pointer',
      marginBottom: 10,
      WebkitTapHighlightColor: 'transparent',
    }}
  >
    <AppIcon iconId={icon} size={32} />
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{
        color: 'var(--color-text)', fontSize: 'var(--text-md)', fontWeight: 600,
        fontFamily: 'var(--font-ui)',
        margin: 0,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {title}
      </p>
      {sub && (
        <p style={{
          color: 'var(--color-muted)', fontSize: 'var(--text-sm)',
          fontFamily: 'var(--font-ui)',
          margin: '2px 0 0',
        }}>
          {sub}
        </p>
      )}
    </div>
    <span style={{ color: 'var(--color-muted)', flexShrink: 0, display: 'flex' }}><PixelIcon name="forward" /></span>
  </motion.button>
)

// ── Main component ────────────────────────────────────────────────────────────

export const MobileFileBrowser = () => {
  const [view, setView]     = useState<View>({ type: 'folders' })
  const [fontSize, setFontSize] = useState<FontSize>('sm')

  const goFolders = () => setView({ type: 'folders' })
  const goFiles   = (folder: FolderEntry) => setView({ type: 'files', folder })

  // Determine slide direction
  const xDir = view.type === 'folders' ? -16 : 16

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)' }}>

      {/* Breadcrumb header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '10px 16px',
        borderBottom: '1px solid var(--color-raised)',
        background: 'var(--color-surface)',
        flexShrink: 0,
        minHeight: 44,
      }}>
        <button
          onPointerUp={goFolders}
          disabled={view.type === 'folders'}
          style={{
            background: 'none', border: 'none', cursor: view.type === 'folders' ? 'default' : 'pointer',
            color: 'var(--color-blue)', fontSize: 'var(--text-base)',
            fontFamily: 'var(--font-ui)',
            opacity: view.type === 'folders' ? 0.4 : 1,
            padding: 0,
          }}
        >
          Files
        </button>

        {view.type !== 'folders' && (
          <>
            <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-base)' }}>/</span>
            <button
              onPointerUp={() => view.type === 'reader' && goFiles(view.folder)}
              disabled={view.type === 'files'}
              style={{
                background: 'none', border: 'none',
                cursor: view.type === 'files' ? 'default' : 'pointer',
                color: 'var(--color-blue)', fontSize: 'var(--text-base)',
                fontFamily: 'var(--font-ui)',
                opacity: view.type === 'files' ? 0.4 : 1,
                padding: 0,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                maxWidth: view.type === 'reader' ? '30%' : '60%',
              }}
            >
              {view.type === 'files' ? view.folder.name : view.folder.name}
            </button>
          </>
        )}

        {view.type === 'reader' && (
          <>
            <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-base)' }}>/</span>
            <span style={{
              color: 'var(--color-muted)', fontSize: 'var(--text-sm)',
              fontFamily: 'var(--font-ui)',
              flex: 1, minWidth: 0,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {view.file.name}
            </span>

            {/* Font size controls */}
            <div style={{ display: 'flex', gap: 4, flexShrink: 0, marginLeft: 6 }}>
              {(['sm', 'base', 'lg'] as const).map((s, i) => (
                <button
                  key={s}
                  onPointerUp={() => setFontSize(s)}
                  style={{
                    background: fontSize === s ? 'var(--color-blue)' : 'color-mix(in srgb, var(--color-text) 6%, transparent)',
                    border: '1px solid',
                    borderColor: fontSize === s ? 'var(--color-blue)' : 'var(--color-raised)',
                    borderRadius: 'var(--radius-window)',
                    color: fontSize === s ? 'var(--color-shadow)' : 'var(--color-muted)',
                    fontSize: (['var(--text-xs)', 'var(--text-sm)', 'var(--text-base)'] as const)[i],
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 600,
                    padding: '2px 6px',
                    cursor: 'pointer',
                    lineHeight: 1.5,
                  }}
                >
                  A
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Content panels */}
      <AnimatePresence mode="wait">

        {view.type === 'folders' && (
          <motion.div
            key="folders"
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
            style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 32px', touchAction: 'pan-y' }}
          >
            {fileFolders.map((folder, i) => (
              <Row
                key={folder.name}
                icon={folder.icon}
                title={folder.name}
                sub={`${folder.files.length} file${folder.files.length !== 1 ? 's' : ''}`}
                onTap={() => goFiles(folder)}
                index={i}
              />
            ))}
          </motion.div>
        )}

        {view.type === 'files' && (
          <motion.div
            key="files"
            initial={{ opacity: 0, x: xDir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: xDir }}
            transition={{ duration: 0.18 }}
            style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 32px', touchAction: 'pan-y' }}
          >
            {view.folder.files.map((file, i) => (
              <Row
                key={file.key}
                icon={file.icon}
                title={file.name}
                onTap={() => setView({ type: 'reader', file, folder: view.folder })}
                index={i}
              />
            ))}
          </motion.div>
        )}

        {view.type === 'reader' && (
          <motion.div
            key={`reader-${view.file.key}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 16 }}
            transition={{ duration: 0.18 }}
            style={{ flex: 1, overflowY: 'auto', padding: '20px 18px 48px', touchAction: 'pan-y' }}
          >
            {view.file.key.endsWith('.md') ? (
              <ReactMarkdown components={makeComponents(fontSize)}>
                {FILE_CONTENTS[view.file.key] ?? '# File not found'}
              </ReactMarkdown>
            ) : (
              <pre style={{
                color: 'var(--color-text)',
                fontSize: FONT_SIZES[fontSize].body,
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.7,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                margin: 0,
              }}>
                {FILE_CONTENTS[view.file.key] ?? 'File not found'}
              </pre>
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}
