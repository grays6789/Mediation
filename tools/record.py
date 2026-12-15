"""Records Heartwood's narration with Kokoro (Apache-2.0 open-weight TTS), offline.

Every prompt, teaching and guidance cue in build/manifest.json becomes an MP3 clip.
Clips of one meditation or teaching are laid end to end in one file, and
audio/index.js says where each clip starts. The app joins clips, bells and silence
into one continuous track at play time, so the MP3s are encoded so that any frame
can follow any other: 24 kHz mono, 64 kbit/s constant bitrate, no bit reservoir.

usage (from the project folder, after npm run content):
  .venv/bin/python -I tools/record.py build/manifest.json www/audio [--only g1,g2] [--limit N]
Needs the two Kokoro model files in tools/voice-models/ (see README) and ffmpeg.
Re-running is cheap: every sentence is cached in .voice-cache/.
"""
import sys, os, re, json, hashlib, subprocess, argparse, base64, unicodedata
import numpy as np
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser()
ap.add_argument("manifest"); ap.add_argument("out")
ap.add_argument("--only", default=""); ap.add_argument("--limit", type=int, default=0)
ap.add_argument("--models", default="tools/voice-models")
ap.add_argument("--cache", default=".voice-cache")
a = ap.parse_args()

SR = 24000
FRAME = 576            # samples per MPEG-2 layer III frame at 24 kHz
BITRATE = 64           # kbit/s
FRAME_BYTES = BITRATE * 1000 * FRAME // 8 // SR   # 192
SENT_GAP = 1.0         # seconds of quiet between sentences
PART_GAP = 2.8         # seconds where the script has " ~ "
CHUNK_CHARS = 300      # sentences are read together, up to this length, so the voice flows
SPEED = {"af_nicole": 0.84, "am_michael": 0.86}
DEFAULT_SPEED = 0.88
SAY_AS = [
 (r"Śāntideva", "Shahnti dayva"), (r"Dōgen", "Doh ghen"), (r"Rāhula", "Rahoola"), (r"Bāhiya", "Bah heeya"),
 (r"[Mm]ettā", "metta"), (r"Saṅgha", "Sangha"), (r"Mahāyāna", "Mahayana"), (r"samādhi", "samahdee"),
 (r"vedanā", "vaydanah"), (r"karuṇā", "karoonah"), (r"[Mm]uditā", "moodeetah"), (r"upekkhā", "oopekkah"),
 (r"Theravāda", "Theravahda"), (r"Nakulapitā", "Nakula pitah"), (r"sīla", "seela"), (r"paññā", "panya"),
 (r"Soṇa", "Sohna"), (r"[Vv]ipassanā", "vipassana"), (r"Satipaṭṭhāna", "Sati pattahna"),
 (r"[Aa]nicca", "a nitcha"), (r"[Tt]onglen", "tong len"), (r"\blamrim\b", "lam rim"), (r"Tilopa", "Tillopa"),
 (r"\bPali\b", "Pahli"), (r"Sayadaw", "Sayah daw"), (r"Mahasi", "Mahahsee"), (r"\bLedi\b", "Laydee"),
 (r"U Ba Khin", "Oo Bah Kin"), (r"[Bb]odhicitta", "bodee chitta"), (r"\bcitta", "chitta"),
 (r"\bS\.T\.O\.P\.", "stop"), (r"\bRAIN\b", "rain"),
]
def speakable(t):
    for pat, rep in SAY_AS: t = re.sub(pat, rep, t)
    t = unicodedata.normalize("NFD", t)
    t = "".join(ch for ch in t if unicodedata.category(ch) != "Mn")
    return t.replace("‘", "'").replace("’", "'").replace("“", '"').replace("”", '"')

def sentences(part):
    s = re.split(r"(?<=[.?!])\s+(?=[A-Z0-9\"'])", part.strip())
    return [x.strip() for x in s if x.strip()]

man = json.load(open(a.manifest))
voices = man["voices"]
kok = Kokoro(os.path.join(a.models, "kokoro-v1.0.onnx"), os.path.join(a.models, "voices-v1.0.bin"))
os.makedirs(a.cache, exist_ok=True); os.makedirs(a.out, exist_ok=True)

def tts(text, engine, lang):
    """One Kokoro call, cached on disk. engine is a voice name, or "a*0.6+b*0.4" for a blend."""
    speed = SPEED.get(engine, DEFAULT_SPEED)
    h = hashlib.sha1(f"v2|{engine}|{lang}|{speed}|{text}".encode()).hexdigest()
    f = os.path.join(a.cache, h + ".npy")
    if os.path.exists(f): return np.load(f)
    voice = engine
    if "+" in engine:
        voice = sum(kok.get_voice_style(n) * float(w) for n, w in (p.split("*") for p in engine.split("+")))
    samples, sr = kok.create(text, voice=voice, speed=speed, lang=lang)
    assert sr == SR
    x = np.asarray(samples, dtype=np.float32)
    np.save(f, x)
    return x

def trim(x, thr=0.006, pad=0.05):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx): return x[:0]
    s = max(0, idx[0] - int(pad * SR)); e = min(len(x), idx[-1] + int(pad * 1.6 * SR))
    y = x[s:e].copy()
    n = min(len(y) // 4, int(0.012 * SR))
    if n > 0:
        y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n)
    return y

def level(x, target_db=-20.0, peak=0.89):
    if not len(x): return x
    win = int(0.05 * SR); n = len(x) // win
    if n == 0: return x
    blocks = x[:n * win].reshape(n, win)
    rms = np.sqrt((blocks ** 2).mean(axis=1))
    voiced = rms[rms > 0.01]
    r = np.sqrt((voiced ** 2).mean()) if len(voiced) else np.sqrt((x ** 2).mean())
    g = 10 ** (target_db / 20) / max(r, 1e-6)
    y = x * g
    m = np.abs(y).max()
    if m > peak:   # gentle limiting of the few loud peaks
        y = np.where(np.abs(y) > 0.7, np.sign(y) * (0.7 + (peak - 0.7) * np.tanh((np.abs(y) - 0.7) / (peak - 0.7))), y)
    return y.astype(np.float32)

def silent_runs(x, hop=240, thr_db=-42):
    n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    quiet = 20 * np.log10(r / np.percentile(r, 95) + 1e-9) < thr_db
    runs, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            runs.append((i * hop, j * hop)); i = j
        else: i += 1
    return runs

def chunks(sents):
    out, cur = [], []
    for s in sents:
        if cur and sum(len(c) + 1 for c in cur) + len(s) > CHUNK_CHARS: out.append(cur); cur = []
        cur.append(s)
    if cur: out.append(cur)
    return out

def spoken_together(sents, engine, lang):
    """Reads several sentences in one breath, so the intonation runs on naturally from one
    to the next, then widens the short pauses Kokoro leaves between them to SENT_GAP.
    Returns None if the pauses can't be found, and the caller reads sentence by sentence."""
    x = trim(tts(" ".join(sents), engine, lang))
    if len(sents) == 1: return x
    runs, L, tot = silent_runs(x), len(x), sum(len(s) for s in sents)
    cuts, acc = [], 0
    for s in sents[:-1]:
        acc += len(s); expect = acc / tot * L
        cand = [r for r in runs if abs((r[0] + r[1]) / 2 - expect) < 0.18 * L and r[1] - r[0] >= 0.06 * SR and r not in cuts]
        if not cand: return None
        cuts.append(max(cand, key=lambda r: r[1] - r[0]))
    cuts.sort(); out, p, keep = [], 0, int(0.08 * SR)
    for s0, e0 in cuts:
        out.append(x[p:min(e0, s0 + keep)]); out.append(np.zeros(int(SENT_GAP * SR), np.float32)); p = max(s0, e0 - keep)
    out.append(x[p:])
    return np.concatenate(out)

def room_ir(seconds=0.6, rt60=0.42, seed=3):
    """A small, soft room: decaying noise with its highs rolled off."""
    rng = np.random.default_rng(seed); n = int(seconds * SR); t = np.arange(n) / SR
    h = rng.standard_normal(n) * np.exp(-6.91 * t / rt60)
    H = np.fft.rfft(h); f = np.fft.rfftfreq(n, 1 / SR); H *= 1 / (1 + (f / 4000) ** 2)
    h = np.fft.irfft(H, n); h[:int(0.012 * SR)] = 0
    return (h / np.sqrt((h ** 2).sum())).astype(np.float32)
ROOM = None

def finish(x, wet=0.10):
    """Warms the voice and takes the edge off the synthetic top end, then adds a little room."""
    global ROOM
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    eq = ("highpass=f=70,equalizer=f=190:t=q:w=0.9:g=1.5,equalizer=f=3300:t=q:w=1.3:g=-1.8,"
          "equalizer=f=7000:t=q:w=1:g=-2.5,lowpass=f=10800")
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
                        "-af", eq, "-f", "f32le", "pipe:1"], input=pcm, capture_output=True, check=True)
    y = np.frombuffer(r.stdout, np.float32).copy()
    if ROOM is None: ROOM = room_ir()
    n = 1 << int(np.ceil(np.log2(len(y) + len(ROOM))))
    rv = np.fft.irfft(np.fft.rfft(y, n) * np.fft.rfft(ROOM, n), n)[:len(y)]
    y = y + wet * rv / (np.abs(rv).max() + 1e-9) * np.abs(y).max()
    return y

def render(text, engine, lang):
    out = [np.zeros(int(0.15 * SR), np.float32)]
    parts = [p for p in text.split(" ~ ") if p.strip()]
    for pi, part in enumerate(parts):
        if pi: out.append(np.zeros(int(PART_GAP * SR), np.float32))
        for ci, ch in enumerate(chunks(sentences(speakable(part)))):
            if ci: out.append(np.zeros(int(SENT_GAP * SR), np.float32))
            y = spoken_together(ch, engine, lang)
            if y is None:
                y = []
                for si, sent in enumerate(ch):
                    if si: y.append(np.zeros(int(SENT_GAP * SR), np.float32))
                    y.append(trim(tts(sent, engine, lang)))
                y = np.concatenate(y)
            out.append(y)
    out.append(np.zeros(int(0.35 * SR), np.float32))
    return level(finish(np.concatenate(out)))

def encode(x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
                        "-c:a", "libmp3lame", "-b:a", f"{BITRATE}k", "-reservoir", "0", "-write_xing", "0",
                        "-id3v2_version", "0", "-write_id3v1", "0", "-f", "mp3", "pipe:1"], input=pcm, capture_output=True, check=True)
    b = r.stdout
    assert len(b) % FRAME_BYTES == 0, f"unexpected frame layout ({len(b)} bytes)"
    return b

idx_file = os.path.join(a.out, "index.json")
index = json.load(open(idx_file)) if os.path.exists(idx_file) else {"clips": {}}
groups = man["groups"]
if a.only: want = set(a.only.split(",")); groups = [g for g in groups if g["g"] in want]
if a.limit: groups = groups[:a.limit]

for n, grp in enumerate(groups, 1):
    v = voices[grp["voice"]]
    blobs, meta, off = [], [], 0
    for t in grp["texts"]:
        b = encode(render(t, v["engine"], v["lang"]))
        frames = len(b) // FRAME_BYTES
        blobs.append(b); meta.append([off, len(b), frames]); off += len(b)
    open(os.path.join(a.out, grp["g"] + ".mp3"), "wb").write(b"".join(blobs))
    index["clips"][grp["g"]] = meta
    json.dump(index, open(idx_file, "w"))
    secs = sum(m[2] for m in meta) * FRAME / SR
    print(f"{n}/{len(groups)} {grp['g']} {secs:.0f}s", flush=True)
print("done", flush=True)
