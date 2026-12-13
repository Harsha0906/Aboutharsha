import { useEffect, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { profile } from '../data/profile'
import { Kicker, Reveal, Section } from './Section'
import StickerPeel from './StickerPeel'

type StickerSpot = {
  src: string
  w: number
  /** offset from the centre of the screen on a ~1200px wide desktop */
  x: number
  y: number
  /** upright phones: offset as a fraction of half the screen width / height (omitted = hidden on phones) */
  phone?: [number, number]
  rotate: number
  hover: number
  active: number
  curl: number
  light: number
  shadow: number
}

const STICKERS: StickerSpot[] = [
  { src: './stickers/holo-party-smiley.png', w: 150, x: 280, y: -130, phone: [0.66, -0.2], rotate: -8, hover: 30, active: 48, curl: 14, light: 0.75, shadow: 0.65 },
  { src: './stickers/holo-compass-star.png', w: 145, x: -280, y: -120, phone: [-0.7, -0.16], rotate: 10, hover: 28, active: 45, curl: 13, light: 0.7, shadow: 0.6 },
  { src: './stickers/holo-sparkle.png', w: 110, x: 330, y: 60, phone: [0.8, 0.09], rotate: 15, hover: 35, active: 50, curl: 10, light: 0.8, shadow: 0.5 },
  { src: './stickers/holo-sunflower.png', w: 130, x: -340, y: 60, phone: [-0.78, 0.12], rotate: -12, hover: 25, active: 40, curl: 12, light: 0.7, shadow: 0.6 },
  { src: './stickers/holo-pinwheel.png', w: 140, x: -440, y: -220, rotate: -16, hover: 30, active: 46, curl: 14, light: 0.75, shadow: 0.6 },
  { src: './stickers/holo-checkered-diamond.png', w: 140, x: 440, y: -210, rotate: 14, hover: 28, active: 45, curl: 13, light: 0.75, shadow: 0.6 },
  { src: './stickers/holo-atom-heart.png', w: 135, x: 430, y: 210, rotate: -10, hover: 30, active: 46, curl: 12, light: 0.8, shadow: 0.6 },
]

export function Hero() {
  const { scrollY } = useScroll()
  const y = useTransform(scrollY, [0, 500], [0, -90])
  const spacing = useTransform(scrollY, [0, 500], ['0em', '0.3em'])
  const opacity = useTransform(scrollY, [0, 380], [1, 0])
  const blur = useTransform(scrollY, [0, 380], ['blur(0px)', 'blur(14px)'])

  // Responsive scaling that dynamically adapts on screen resize and orientation change
  const [win, setWin] = useState(() =>
    typeof window !== 'undefined' ? { w: window.innerWidth, h: window.innerHeight } : { w: 1200, h: 800 },
  )
  useEffect(() => {
    const onResize = () => setWin({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
    }
  }, [])

  // phones (upright): a lighter set of stickers tucked around the edges of the head, so none cover the face
  // (upright tablets use the same arrangement, scaled up)
  const phone = win.w < 1100 && win.h > win.w * 1.1
  const k = Math.min(1, win.w / 1200)
  const place = (st: StickerSpot) =>
    phone
      ? {
          x: Math.round(st.phone![0] * (win.w / 2)),
          y: Math.round(st.phone![1] * (win.h / 2)),
        }
      : { x: Math.round(st.x * Math.max(0.36, k)), y: Math.round(st.y * Math.max(0.6, k)) }
  const size = (w: number) => Math.round(phone ? w * Math.min(0.85, Math.max(0.42, win.w / 780)) : w * Math.max(0.55, k))
  const shown = phone ? STICKERS.filter((st) => st.phone) : STICKERS
  return (
    <section id="hero" data-stop className="hero">
      <div className="hero-pin">
        {/* Interactive peelable holographic stickers */}
        <div className="hero-stickers">
          <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {shown.map((st) => (
              <StickerPeel
                key={`${st.src}-${phone ? 'p' : 'd'}`}
                imageSrc={st.src}
                width={size(st.w)}
                finish="holo"
                initialPosition={place(st)}
                rotate={st.rotate}
                peelBackHoverPct={st.hover}
                peelBackActivePct={st.active}
                curlRadius={st.curl}
                lightingIntensity={st.light}
                shadowIntensity={st.shadow}
                draggable
                intro
              />
            ))}
          </div>
        </div>

        <motion.div className="hero-copy" style={{ opacity, filter: blur }}>
          <motion.h1 className="hero-title" style={{ y, letterSpacing: spacing }}>
            <span className="hero-hi">Hi, I'm</span> {profile.shortName}
          </motion.h1>
          <motion.p className="hero-sub" style={{ y: useTransform(scrollY, [0, 500], [0, -50]) }}>
            {profile.title} · {profile.tagline}
          </motion.p>
        </motion.div>
        <motion.a href="#about" className="scroll-cue" style={{ opacity }}>
          <span>Scroll</span>
          <i>
            <b />
          </i>
        </motion.a>
      </div>
    </section>
  )
}

export function About() {
  return (
    <Section id="about" side="right">
      <Kicker n={1}>About</Kicker>
      <Reveal>
        <h2 className="h2">
          Code that you can <em>play with.</em>
        </h2>
      </Reveal>
      {profile.about.map((p, i) => (
        <Reveal key={i} delay={0.1 + i * 0.08}>
          <p className="lead">{p}</p>
        </Reveal>
      ))}
      <Reveal delay={0.3}>
        <dl className="facts">
          {profile.facts.map((f) => (
            <div key={f.k}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  )
}
