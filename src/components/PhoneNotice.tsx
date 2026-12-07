import { useEffect } from 'react'
import { HOME_URL } from '../config'

/**
 * DeanOS is desktop only. Phones go to Dean's personal site instead.
 * While DeanOS itself still lives on that domain, redirecting would loop,
 * so phones there get a short note with a link.
 */
export default function PhoneNotice() {
  const home = new URL(HOME_URL).hostname.replace(/^www\./, '')
  const here = window.location.hostname.replace(/^www\./, '')
  const sameSite = here === home

  useEffect(() => {
    if (!sameSite) window.location.replace(HOME_URL)
  }, [sameSite])

  return (
    <main style={{
      minHeight: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center',
      gap: '12px', padding: '24px', background: 'var(--color-bg)', color: 'var(--color-text)',
      fontFamily: 'var(--font-ui)',
    }}>
      <h1 style={{ margin: 0, fontSize: 'var(--text-2xl)' }}>DeanOS needs a bigger screen</h1>
      <p style={{ margin: 0, fontSize: 'var(--text-lg)', color: 'var(--color-muted)', lineHeight: 1.5 }}>
        It's a desktop you explore with a mouse and keyboard. Open it on a laptop or desktop computer.
      </p>
      {!sameSite && (
        <a href={HOME_URL} style={{ color: 'var(--color-blue)', fontSize: 'var(--text-lg)' }}>Go to deancimatu.com</a>
      )}
    </main>
  )
}
