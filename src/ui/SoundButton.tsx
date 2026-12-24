import { useState } from 'react'
import { useMotionValueEvent, useScroll } from 'framer-motion'

/** Only around the first screen: further down the page there is no loading animation to replay. */
export default function SoundButton({ busy, onPlay }: { busy: boolean; onPlay: () => void }) {
  const { scrollY } = useScroll()
  const [atTop, setAtTop] = useState(true)
  useMotionValueEvent(scrollY, 'change', (y) => setAtTop(y < 200))
  if (!atTop) return null
  return (
    <button type="button" className="sound-btn" disabled={busy} onClick={onPlay}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
      </svg>
      Tap for sound
    </button>
  )
}
