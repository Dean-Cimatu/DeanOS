import { useState, useCallback } from 'react'
import type { DesktopFile } from '../data/desktopFiles'
import { useSystemStore } from '../store/systemStore'
import { AppIcon } from './os/AppIcon'
import { ContextMenu } from './os/ContextMenu'
import { openDesktopFile } from '../lib/launch'
import { GlyphIcon } from './os/Icon'
import { useProfile } from '../hooks/useProfile'

interface Props {
  file: DesktopFile
}


export default function FileIcon({ file }: Props) {
  const addNotification = useSystemStore(s => s.addNotification)
  const [ctx, setCtx] = useState<{ x: number; y: number } | null>(null)
  const [selected, setSelected] = useState(false)
  const riced = useProfile() === 'dean'

  const handleOpen = useCallback(() => openDesktopFile(file), [file])

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSelected(true)
    setCtx({ x: e.clientX, y: e.clientY })
  }

  const fileType =
    file.iconId === 'folder' ? 'Folder' :
    file.iconId === 'resume' || file.iconId === 'document' ? 'Document' :
    'Application'

  return (
    <>
      <button
        type="button"
        onDoubleClick={handleOpen}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleOpen() } }}
        onClick={() => setSelected(true)}
        onBlur={() => setSelected(false)}
        onContextMenu={handleContextMenu}
        className="btn-reset hv-bg"
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: riced ? '8px' : '6px', padding: '8px 6px', borderRadius: 'var(--radius-window)',
          cursor: 'default', userSelect: 'none',
          width: 80,
          '--bg': selected ? 'color-mix(in srgb, var(--color-blue) 14%, transparent)' : 'transparent',
          '--bg-hover': selected ? 'color-mix(in srgb, var(--color-blue) 14%, transparent)' : 'color-mix(in srgb, var(--color-blue) 7%, transparent)',
          border: selected ? '1px solid color-mix(in srgb, var(--color-blue) 30%, transparent)' : '1px solid transparent',
          transition: 'background-color var(--duration-fast), border-color var(--duration-fast)',
        }}
      >
        {/* Guest gets friendly tiles; Dean gets bare glyphs in a boxed slot */}
        {riced
          ? <span style={{
              width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'color-mix(in srgb, var(--color-bg) 80%, transparent)',
              border: '1px solid var(--color-raised)', borderRadius: 'var(--radius-control)',
            }}><GlyphIcon iconId={file.iconId} size={24} /></span>
          : <AppIcon iconId={file.iconId} size={48} />}
        <span style={{
          fontSize: 'var(--text-xs)', color: 'var(--color-on-wallpaper)', textAlign: 'center',
          fontFamily: riced ? 'var(--font-mono)' : 'var(--font-ui)', lineHeight: 1.3,
          wordBreak: 'break-word', maxWidth: '72px',
          textShadow: '0 1px 3px color-mix(in srgb, var(--color-shadow) 85%, transparent), 0 0 1px var(--color-shadow)',
        }}>
          {riced ? file.name.toLowerCase() : file.name}
        </span>
      </button>

      {ctx && (
        <ContextMenu
          position={ctx}
          onClose={() => { setCtx(null); setSelected(false) }}
          items={[
            { label: 'Open', icon: 'play', onClick: handleOpen },
            { divider: true },
            {
              label: 'Rename', icon: 'pencil',
              onClick: () => addNotification({
                type: 'warning', title: 'Rename',
                message: 'Rename is not available in this version.',
              }),
            },
            {
              label: 'Properties', icon: 'info',
              onClick: () => addNotification({
                type: 'info', title: file.name,
                message: `Type: ${fileType}`,
              }),
            },
            { divider: true },
            {
              label: 'Delete', icon: 'trash', danger: true,
              onClick: () => addNotification({
                type: 'warning', title: 'Delete',
                message: 'Delete is not available in this version.',
              }),
            },
          ]}
        />
      )}
    </>
  )
}
