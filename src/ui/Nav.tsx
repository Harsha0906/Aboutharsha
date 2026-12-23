import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sections } from '../data/profile'
import { scroll } from '../state'

export default function Nav() {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const i = Math.round(scroll.t)
      setActive((a) => (a === i ? a : i))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // the phone menu closes on Escape and whenever the page scrolls on
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close)
    }
  }, [open])

  return (
    <>
      {/* desktop / tablet: dot rail on the right */}
      <nav className="nav" aria-label="Sections">
        {sections.map((s, i) => (
          <a key={s.id} href={`#${s.id}`} className={i === active ? 'on' : ''} aria-current={i === active ? 'true' : undefined}>
            <span className="nav-label">{s.label}</span>
            <span className="nav-dot" />
          </a>
        ))}
      </nav>

      {/* phones: a small pill in the bottom corner that opens the section list */}
      <div className="mnav">
        <AnimatePresence>
          {open && (
            <motion.nav
              id="mnav-list"
              className="mnav-list"
              aria-label="Sections"
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
            >
              {sections.map((s, i) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={i === active ? 'on' : ''}
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="mnav-n">{String(i).padStart(2, '0')}</span>
                  {s.label}
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
        <button
          type="button"
          className="mnav-btn"
          aria-expanded={open}
          aria-controls="mnav-list"
          aria-label={open ? 'Close sections menu' : 'Open sections menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="mnav-ico" aria-hidden="true">{open ? '×' : '≡'}</span>
        </button>
      </div>
    </>
  )
}
