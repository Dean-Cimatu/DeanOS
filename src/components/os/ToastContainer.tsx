import { AnimatePresence, motion } from 'framer-motion'
import { useSystemStore } from '../../store/systemStore'
import { useProfile } from '../../hooks/useProfile'
import Toast from './Toast'

/**
 * Pop-ups for new notifications. They are a view of the notification
 * list: when one times out or is closed it leaves the screen but stays in
 * the list until dismissed there. Dean's appear top right under the bar,
 * like mako; Guest's bottom right, above the panel.
 */
export default function ToastContainer() {
  const notifications = useSystemStore(s => s.notifications)
  const hidePopup = useSystemStore(s => s.hidePopup)
  const top = useProfile() === 'dean'

  // Newest first, at most three at once
  const visible = notifications.filter(n => n.popup).slice(0, 3)

  return (
    <div style={{
      position: 'absolute',
      // inside the desktop area, so clear of the bar or panel
      ...(top ? { top: '12px' } : { bottom: '16px' }),
      right: '16px',
      zIndex: 8000,
      display: 'flex',
      flexDirection: top ? 'column' : 'column-reverse',
      gap: '8px',
      pointerEvents: 'none',
    }}>
      <AnimatePresence>
        {visible.map(n => (
          <motion.div
            key={n.id}
            layout
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ pointerEvents: 'auto' }}
          >
            <Toast
              id={n.id}
              type={n.type}
              title={n.title}
              message={n.message}
              onDismiss={() => hidePopup(n.id)}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
