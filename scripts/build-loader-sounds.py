"""Synthesises the loading-screen typewriter sound (no samples, so nothing to license).

  keys.wav  15 key clicks, one every 80 ms (SLOT); src/sound.ts re-spaces them to the loader's speed
  bell.mp3  the carriage bell when the name lands

Re-run only to change the sound (needs: pip install numpy scipy, and ffmpeg):
  python3 scripts/build-loader-sounds.py
"""
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR, SLOT, CLICKS = 32000, 0.08, 15
rng = np.random.default_rng(7)


def t(d):
    return np.arange(round(SR * d)) / SR


def noise(d, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.standard_normal(len(t(d))))


def decay(d, k):
    return np.exp(-t(d) * k)


def room(x):
    """A touch of small-room reverb; wraps around, so the key loop has no seam."""
    ir = np.zeros(len(x))
    tail = noise(0.6, 200, 6000) * decay(0.6, 10)
    ir[: len(tail)] = tail / np.sqrt((tail**2).sum())
    return x + 0.1 * np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir), len(x))


def keys():
    loop = np.zeros(round(SR * SLOT * CLICKS))
    for i in range(CLICKS):
        f, d, at = rng.uniform(0.9, 1.12), 0.05, round(i * SLOT * SR)
        strike = 0.8 * rng.uniform(0.75, 1) * noise(d, 1500 * f, 5200 * f) * decay(d, 170)
        strike += 0.45 * np.sin(2 * np.pi * 230 * f * t(d)) * decay(d, 95)
        release = 0.25 * noise(0.02, 2500, 8000) * decay(0.02, 300)
        loop[at : at + len(strike)] += strike
        at += round(0.035 * SR)
        loop[at : at + len(release)] += release
    return room(loop)


def bell():
    d = 2.2
    partials = [(2093, 0.5, 3), (4215, 0.22, 5), (6340, 0.1, 8)]
    x = room(0.75 * sum(a * np.sin(2 * np.pi * f * t(d)) * decay(d, k) for f, a, k in partials))
    x[-SR // 2 :] *= np.linspace(1, 0, SR // 2)
    return x


def write(path, x):
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


out = Path(__file__).parent.parent / 'src/assets/sound'
k, b = keys(), bell()
gain = 0.85 / max(abs(k).max(), abs(b).max())
write(out / 'keys.wav', k * gain)
with tempfile.TemporaryDirectory() as tmp:
    write(Path(tmp) / 'bell.wav', b * gain)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{tmp}/bell.wav', '-b:a', '64k', str(out / 'bell.mp3')], check=True)
