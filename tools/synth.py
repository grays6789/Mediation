"""Synthesize Heartwood's bells, silence frame and ambient loops (no samples, no licences).
Usage: .venv/bin/python -I tools/synth.py www/sounds
Writes bell-start.mp3, bell-end.mp3, bell-soft.mp3, silence.json (one 24 ms MP3 frame, base64),
rain.wav, ocean.wav, night.wav, stream.wav (seamless loops: built in the frequency domain so they are periodic)."""
import sys, os, json, base64, subprocess, wave
import numpy as np

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
SR = 24000
rng = np.random.default_rng(7)

def enc_mp3(x, path):
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype('<i2').tobytes()
    p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-c:a', 'libmp3lame', '-b:a', '48k', '-reservoir', '0', '-write_xing', '0',
                        '-id3v2_version', '0', '-write_id3v1', '0', '-f', 'mp3', '-'], input=pcm, capture_output=True)
    b = p.stdout
    assert p.returncode == 0 and len(b) % 144 == 0, (p.stderr, len(b))
    if path:
        open(path, 'wb').write(b)
    return b

def bowl(dur, f0, amp=0.5, decay=1.0, bright=1.0):
    t = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0, 1.0), (2.01, 0.55 * bright, 1.6), (2.74, 0.42 * bright, 2.1), (5.3, 0.16 * bright, 3.6), (8.6, 0.07 * bright, 5.5)]
    y = np.zeros_like(t)
    for r, a, dk in parts:
        f = f0 * r
        beat = 1 + 0.18 * np.sin(2 * np.pi * (0.7 + r * 0.13) * t + r)
        y += a * beat * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * dk / (decay * 4.2))
    att = np.minimum(1, t / 0.006)
    strike = rng.standard_normal(len(t)) * np.exp(-t * 90) * 0.08
    y = (y * att + strike)
    y *= amp / np.max(np.abs(y))
    fade = np.minimum(1, (dur - t) / 0.4)
    return y * fade

start = bowl(9.0, 216, 0.38)
end = np.zeros(int(13 * SR))
b = bowl(8.5, 216, 0.5)
for off in (0.0, 4.2):
    i = int(off * SR); end[i:i + len(b)] += b[:len(end) - i]
end *= 0.38 / np.max(np.abs(end))
soft = bowl(6.0, 288, 0.24, decay=0.8, bright=0.6)
enc_mp3(start, f'{OUT}/bell-start.mp3')
enc_mp3(end, f'{OUT}/bell-end.mp3')
enc_mp3(soft, f'{OUT}/bell-soft.mp3')

sil = enc_mp3(np.zeros(SR * 6), None)
frames = [sil[i:i + 144] for i in range(0, len(sil), 144)]
mid = frames[len(frames) // 2]
assert all(f == mid for f in frames[5:-5]), 'silent frames differ'
json.dump({'silence': base64.b64encode(mid).decode()}, open(f'{OUT}/silence.json', 'w'))

ASR = 22050
def shaped(n, shape):
    """Periodic noise of n samples whose spectrum follows shape(freqs)."""
    spec = rng.standard_normal(n // 2 + 1) + 1j * rng.standard_normal(n // 2 + 1)
    f = np.fft.rfftfreq(n, 1 / ASR)
    spec *= shape(np.maximum(f, 1))
    spec[0] = 0
    y = np.fft.irfft(spec, n)
    return y / np.max(np.abs(y))

def periodic_env(n, cycles, depth, seed_phase=0.0):
    t = np.arange(n) / n
    e = np.ones(n)
    for k, c in enumerate(cycles):
        e += depth[k] * np.sin(2 * np.pi * c * t + seed_phase + k * 1.7)
    return e

def save_wav(x, path, peak=0.5):
    x = x / np.max(np.abs(x)) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(ASR)
        w.writeframes((x * 32767).astype('<i2').tobytes())

L = ASR * 48
# rain: pinkish hiss rolled off at the top, plus soft drops placed circularly
rain = shaped(L, lambda f: (f ** -0.35) * (1 / (1 + (f / 5000) ** 2)) * (1 / (1 + (180 / f) ** 2)))
rain *= periodic_env(L, [2, 3, 5], [0.08, 0.06, 0.05])
drops = np.zeros(L)
for _ in range(900):
    i = rng.integers(0, L); ln = int(ASR * rng.uniform(0.004, 0.02)); a = rng.uniform(0.05, 0.4)
    k = np.arange(ln); d = a * rng.standard_normal(ln) * np.exp(-k / (ln / 4))
    idx = (i + k) % L; drops[idx] += d
from numpy.fft import rfft, irfft
D = rfft(drops); fr = np.fft.rfftfreq(L, 1 / ASR); D *= 1 / (1 + (fr / 3500) ** 2) * (1 / (1 + (400 / np.maximum(fr, 1)) ** 2)); drops = irfft(D, L)
save_wav(rain + 0.6 * drops / np.max(np.abs(drops)), f'{OUT}/rain.wav', 0.2)
# ocean: brown noise with slow swells (8 waves per loop)
oc = shaped(L, lambda f: (f ** -0.9) * (1 / (1 + (f / 1800) ** 2)) * (1 / (1 + (40 / f) ** 2)))
t = np.arange(L) / L
sw = 0.25 + 0.75 * (0.5 + 0.5 * np.sin(2 * np.pi * 8 * t - 1.2)) ** 2.2
hiss = shaped(L, lambda f: (1 / (1 + (f / 4000) ** 2)) * (1 / (1 + (900 / f) ** 2)))
save_wav(oc * sw + 0.35 * hiss * sw ** 2, f'{OUT}/ocean.wav', 0.24)
# night: soft air plus distant crickets (circular placement)
air = shaped(L, lambda f: (f ** -0.8) * (1 / (1 + (f / 1200) ** 2)) * (1 / (1 + (60 / f) ** 2)))
cr = np.zeros(L); n = np.arange(L)
for c in range(3):
    f = rng.uniform(3900, 4700); per = rng.uniform(0.55, 0.9); start = rng.uniform(0, 1)
    ph = ((n / ASR / per + start) % 1.0)
    gate = ((ph < 0.18) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * n / ASR)) ** 2)
    k = round(f * L / ASR); fexact = k * ASR / L  # periodic carrier
    slow = 0.5 + 0.5 * np.sin(2 * np.pi * (c + 2) * n / L + c)
    cr += gate * slow * np.sin(2 * np.pi * fexact * n / ASR)
save_wav(air + 0.05 * cr, f'{OUT}/night.wav', 0.16)
# stream: bright burbling water
st = shaped(L, lambda f: (1 / (1 + (f / 2600) ** 2)) * (1 / (1 + (250 / f) ** 2)))
mod = shaped(L, lambda f: np.exp(-((f - 9) / 6) ** 2))
save_wav(st * (0.6 + 0.4 * mod), f'{OUT}/stream.wav', 0.18)
print('ok')
