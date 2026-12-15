"""Records Heartwood's narration with Kokoro (Apache-2.0 open-weight TTS), offline.

Every prompt, teaching and guidance cue in build/manifest.json becomes an MP3 clip.
Clips of one meditation or teaching are laid end to end in one file, and
audio/index.js says where each clip starts. The app joins clips, bells and silence
into one continuous track at play time, so the MP3s are encoded so that any frame
can follow any other: 24 kHz mono, 48 kbit/s constant bitrate, no bit reservoir.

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
FRAME_BYTES = 144      # 48 kbit/s * 576 / 8 / 24000
SENT_GAP = 0.7         # seconds between sentences
PART_GAP = 2.6         # seconds where the script has " ~ "
SPEED = {"af_nicole": 0.86}
DEFAULT_SPEED = 0.9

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
    speed = SPEED.get(engine, DEFAULT_SPEED)
    h = hashlib.sha1(f"{engine}|{lang}|{speed}|{text}".encode()).hexdigest()
    f = os.path.join(a.cache, h + ".npy")
    if os.path.exists(f): return np.load(f)
    samples, sr = kok.create(text, voice=engine, speed=speed, lang=lang)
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

def render(text, engine, lang):
    out = [np.zeros(int(0.15 * SR), np.float32)]
    parts = [p for p in text.split(" ~ ") if p.strip()]
    for pi, part in enumerate(parts):
        if pi: out.append(np.zeros(int(PART_GAP * SR), np.float32))
        for si, sent in enumerate(sentences(speakable(part))):
            if si: out.append(np.zeros(int(SENT_GAP * SR), np.float32))
            out.append(trim(tts(sent, engine, lang)))
    out.append(np.zeros(int(0.35 * SR), np.float32))
    return level(np.concatenate(out))

def encode(x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
                        "-c:a", "libmp3lame", "-b:a", "48k", "-reservoir", "0", "-write_xing", "0",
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
