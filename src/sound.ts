import keysUrl from './assets/sound/keys.wav'
import bellUrl from './assets/sound/bell.mp3'

// The loading screen's typewriter. Browsers block audio until the visitor taps, so nothing is
// created or downloaded before prepareTypewriter(), which must be called from a click handler.
const SLOT = 0.08 // seconds per key click in keys.wav (see scripts/build-loader-sounds.py)
const VOLUME = 0.6

let ctx: AudioContext | undefined
let samples: Promise<[AudioBuffer, AudioBuffer]> | undefined

export type Typewriter = { start: () => void; land: () => void; stop: () => void }

/** interval: seconds between clicks, matched to how long the loader shows each typeface */
export async function prepareTypewriter(interval: number): Promise<Typewriter> {
  const ac = (ctx ??= new AudioContext())
  const resumed = ac.resume() // before any await, or iOS no longer counts it as part of the tap
  const load = async (url: string) => {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${url}: ${res.status}`)
    return ac.decodeAudioData(await res.arrayBuffer())
  }
  samples ??= Promise.all([load(keysUrl), load(bellUrl)])
  samples.catch(() => (samples = undefined)) // let the next tap try again
  const [[keys, bell]] = await Promise.all([samples, resumed])

  const gain = ac.createGain()
  gain.gain.value = VOLUME
  gain.connect(ac.destination)
  const play = (buffer: AudioBuffer, loop = false) => {
    const node = ac.createBufferSource()
    node.buffer = buffer
    node.loop = loop
    node.connect(gain)
    node.start()
    return node
  }
  let typing: AudioBufferSourceNode | undefined
  const stop = () => {
    typing?.stop()
    typing = undefined
  }
  return {
    start: () => {
      stop()
      typing = play(spaced(ac, keys, interval), true)
    },
    land: () => {
      stop()
      play(bell)
    },
    stop,
  }
}

/** the same clicks, one every `interval` seconds */
function spaced(ac: AudioContext, keys: AudioBuffer, interval: number) {
  if (Math.abs(interval - SLOT) < 0.001) return keys
  const src = keys.getChannelData(0)
  const slot = Math.round(SLOT * keys.sampleRate)
  const step = Math.round(interval * keys.sampleRate)
  const clicks = Math.round(src.length / slot)
  const out = ac.createBuffer(1, clicks * step, keys.sampleRate)
  const data = out.getChannelData(0)
  const n = Math.min(slot, step)
  for (let c = 0; c < clicks; c++)
    for (let i = 0; i < n; i++) data[c * step + i] = (src[c * slot + i] ?? 0) * Math.min(1, (n - i) / (n * 0.25))
  return out
}
