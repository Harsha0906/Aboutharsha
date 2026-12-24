import { useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Typewriter } from '../sound'
import { loaderFaces, loaderName, loaderViewBox } from './loaderNames'

const FLICK = 80 // ms each typeface stays on screen
const FLICK_REDUCED = 400
const HOLD = 350 // ms to rest on the handwritten name before the site appears

const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const flick = reduced ? FLICK_REDUCED : FLICK

type Props = { done: boolean; sound?: Typewriter; onClosed?: () => void }

export default function Loader({ done, sound, onClosed }: Props) {
  // a cached visit is ready almost at once: always play long enough to see every typeface at full speed,
  // twice with sound so the typing has time to register
  const [played, setPlayed] = useState(false)
  const [closed, setClosed] = useState(false)
  const landed = done && played

  useEffect(() => {
    sound?.start()
    const id = setTimeout(() => setPlayed(true), FLICK * loaderFaces.length * (sound ? 2 : 1))
    return () => {
      clearTimeout(id)
      sound?.stop()
    }
  }, [sound])

  useEffect(() => {
    if (!landed) return
    sound?.land()
    const id = setTimeout(() => {
      setClosed(true)
      onClosed?.()
    }, HOLD)
    return () => clearTimeout(id)
  }, [landed, sound, onClosed])

  return (
    <AnimatePresence>
      {!closed && (
        <motion.div
          className="loader"
          role="status"
          aria-label={`${loaderName}, loading`}
          exit={{ opacity: 0, filter: 'blur(12px)' }}
          transition={{ duration: 0.9 }}
        >
          {/* the flicking is a CSS opacity animation so it keeps going while the 3D scene blocks the main thread */}
          <div className={landed ? 'loader-name landed' : 'loader-name'} aria-hidden="true">
            {loaderFaces.map(({ face, d }, i) => (
              <svg
                key={face}
                viewBox={loaderViewBox}
                style={{ '--delay': `${i * flick}ms`, '--cycle': `${flick * loaderFaces.length}ms` } as CSSProperties}
              >
                <path d={d} />
              </svg>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
