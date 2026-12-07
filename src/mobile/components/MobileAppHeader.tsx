import { useRef } from 'react'
import { AppIcon } from '../../components/os/AppIcon'
import { mobileApps } from '../data/mobileAppRegistry'
import { useMobileStore } from '../store/mobileStore'
import { PixelIcon } from '../../components/os/PixelIcon'

export const MobileAppHeader = ({ appId }: { appId: string }) => {
  const app = mobileApps.find(a => a.id === appId)
  const dragStart = useRef<number | null>(null)

  const closeApp = () => useMobileStore.getState().closeApp()

  return (
    <div
      style={{
        flexShrink: 0,
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-raised)',
        cursor: 'grab',
        touchAction: 'none',
        /* Safe-area padding pushes the visible row below the status bar
           while keeping var(--color-surface) continuous behind it */
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
      onPointerDown={e => { dragStart.current = e.clientY }}
      onPointerUp={e => {
        if (dragStart.current !== null && e.clientY - dragStart.current > 100) closeApp()
        dragStart.current = null
      }}
      onPointerCancel={() => { dragStart.current = null }}
    >
      {/* Actual header row */}
      <div style={{
        height: 52,
        display: 'flex', alignItems: 'center',
        paddingLeft: 12, paddingRight: 12,
        gap: 10,
      }}>
      {/* App icon */}
      <AppIcon iconId={appId} size={32} />

      {/* App name */}
      <span style={{
        flex: 1,
        color: 'var(--color-text)', fontSize: 'var(--text-lg)', fontWeight: 600,
        fontFamily: 'var(--font-ui)',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {app?.name ?? appId}
      </span>

      {/* Close button */}
      <button
        onPointerDown={e => e.stopPropagation()}
        onPointerUp={e => { e.stopPropagation(); closeApp() }}
        style={{
          background: 'color-mix(in srgb, var(--color-text) 8%, transparent)',
          border: 'none', cursor: 'pointer',
          color: 'var(--color-muted)', fontSize: 'var(--text-lg)',
          width: 32, height: 32, borderRadius: 'var(--radius-window)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <PixelIcon name="close" label="Close" />
      </button>
      </div>
    </div>
  )
}
