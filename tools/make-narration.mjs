// Records Heartwood's narration: every meditation prompt, every path teaching, and the voice sample.
// The recordings are bundled in the app, so they play offline with no network voice and no delay.
//
// Needs: Node 22+, ffmpeg (brew install ffmpeg), and an OpenAI API key in OPENAI_API_KEY.
// NOTE: OpenAI shuts down gpt-4o-mini-tts on January 6, 2027. Record before then; the files you
// make are yours to keep and ship. After that date, change speakRaw() below to another provider.
//
//   node tools/make-narration.mjs --samples          one passage in several voices, to choose a voice
//   node tools/make-narration.mjs --dry              count what would be recorded, spend nothing
//   node tools/make-narration.mjs --yes              record everything (resumes if interrupted)
//   options: --voice=marin  --only=m-anapana,t-learn-1  --gap=2.2
//
// Output: www/audio/<group>.mp3 (one file per meditation or teaching, clips laid end to end)
//         www/audio/index.js   (where each clip starts and how long it is; the app reads this)
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import path from "node:path";
import os from "node:os";

const args = Object.fromEntries(process.argv.slice(2).map(a => { const m = a.match(/^--([^=]+)(?:=(.*))?$/); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const MODEL = args.model || "gpt-4o-mini-tts";
const VOICE = args.voice || "marin";
const GAP = Number(args.gap || 2.2);          // seconds of silence where the script has " ~ "
const RATE = 24000;                           // OpenAI pcm: 24 kHz, 16-bit signed, mono
const INSTRUCTIONS = [
  "You are an experienced, kind meditation teacher guiding a student who is sitting with eyes closed.",
  "Speak slowly, softly and warmly, in a low, relaxed voice, as if in a quiet room.",
  "Leave a natural pause after each sentence. Never sound cheerful, excited, theatrical or like an advertisement.",
  "Pali and Sanskrit words are written phonetically; say them gently and evenly."
].join(" ");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "www/audio");
const CACHE = path.join(ROOT, ".narration-cache");

// ---------- read the scripts out of the app itself, so the audio always matches the text ----------
function loadContent() {
  const html = readFileSync(path.join(ROOT, "www/index.html"), "utf8");
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const data = blocks.find(b => b.includes("const MEDS"));
  if (!data) throw new Error("Could not find the meditation scripts in www/index.html");
  const ctx = { window: {}, console };
  return vm.runInNewContext(data + "\n;({MEDS, PATHS, EXTRA_AUDIO})", ctx);
}
function clipList() {
  const { MEDS, PATHS, EXTRA_AUDIO } = loadContent();
  const groups = [];
  MEDS.forEach(m => groups.push({ g: "m-" + m.id, texts: m.s.map(x => x[1]) }));
  PATHS.forEach(p => p.days.forEach(d => groups.push({ g: `t-${p.id}-${d.n}`, texts: d.talk })));
  groups.push({ g: "x-sample", texts: [EXTRA_AUDIO[0].text] });
  return groups;
}

// ---------- pronunciation: the same respellings the app uses for device voices ----------
const SAY_AS = [[/anicca/gi,"a nitcha"],[/paññā/gi,"panya"],[/sīla/gi,"seela"],[/\bcitta/gi,"chitta"],[/\blamrim\b/gi,"lam rim"],[/\bPali\b/g,"Pahli"],[/Śāntideva/g,"Shantideva"],[/Atiśa/g,"Atisha"],[/tonglen/gi,"tong len"],[/bodhicitta/gi,"bodee chitta"],[/Dōgen/g,"Doh ghen"],[/Rāhula/g,"Rahoola"],[/Bāhiya/g,"Bahheeya"],[/Tilopa/g,"Tillopa"]];
function speakable(t) { SAY_AS.forEach(([re, s]) => { t = t.replace(re, s); }); return t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‘’]/g, "'"); }

// ---------- text to speech (swap this function to change provider) ----------
async function speakRaw(text, voice) {
  if (process.env.HEARTWOOD_FAKE_TTS) { // test hook: a quiet tone instead of a voice, costs nothing
    const n = Math.round(Math.min(8, text.length / 15) * RATE), b = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(3000 * Math.sin(i * 2 * Math.PI * 220 / RATE)), i * 2);
    return b;
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Set OPENAI_API_KEY first.");
  for (let attempt = 1; ; attempt++) {
    const r = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, voice, input: text, instructions: INSTRUCTIONS, response_format: "pcm" })
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 6) { await new Promise(s => setTimeout(s, 2000 * attempt * attempt)); continue; }
    throw new Error(`Speech request failed (${r.status}): ${body.slice(0, 300)}`);
  }
}
async function speak(text, voice) {
  mkdirSync(CACHE, { recursive: true });
  const h = createHash("sha1").update([MODEL, voice, INSTRUCTIONS, text].join("\n")).digest("hex");
  const f = path.join(CACHE, h + ".pcm");
  if (existsSync(f)) return readFileSync(f);
  const pcm = await speakRaw(text, voice);
  writeFileSync(f, pcm);
  return pcm;
}
const silence = sec => Buffer.alloc(Math.round(sec * RATE) * 2);

// One prompt: its parts with real silence between them, encoded on its own so the app can play it alone.
async function renderClip(text, voice) {
  const parts = text.split(" ~ ").map(speakable);
  const bufs = [silence(0.25)];
  for (let i = 0; i < parts.length; i++) {
    if (i) bufs.push(silence(GAP));
    bufs.push(await speak(parts[i], voice));
  }
  bufs.push(silence(0.5));
  const pcm = Buffer.concat(bufs);
  return { mp3: encode(pcm), sec: pcm.length / 2 / RATE };
}
function encode(pcm) {
  const dir = path.join(os.tmpdir(), "heartwood-narration"); mkdirSync(dir, { recursive: true });
  const i = path.join(dir, "in.pcm"), o = path.join(dir, "out.mp3");
  writeFileSync(i, pcm);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "s16le", "-ar", String(RATE), "-ac", "1", "-i", i, "-c:a", "libmp3lame", "-b:a", "64k", o]);
  return readFileSync(o);
}
function checkFfmpeg() { try { execFileSync("ffmpeg", ["-version"], { stdio: "ignore" }); } catch { console.error("ffmpeg is needed: brew install ffmpeg"); process.exit(1); } }

// ---------- commands ----------
async function samples() {
  checkFfmpeg();
  const dir = path.join(ROOT, "narration-samples"); mkdirSync(dir, { recursive: true });
  const groups = clipList();
  const text = groups.find(g => g.g === "m-anapana").texts[0];
  const voices = args.voices ? String(args.voices).split(",") : ["marin", "cedar", "sage", "shimmer", "coral", "ballad"];
  for (const v of voices) {
    const { mp3 } = await renderClip(text, v);
    writeFileSync(path.join(dir, v + ".mp3"), mp3);
    console.log("✓ narration-samples/" + v + ".mp3");
  }
  console.log("\nListen, pick one, then: node tools/make-narration.mjs --voice=NAME --yes");
}

async function all() {
  let groups = clipList();
  if (args.only) { const want = new Set(String(args.only).split(",")); groups = groups.filter(g => want.has(g.g)); }
  const chars = groups.reduce((a, g) => a + g.texts.reduce((b, t) => b + t.length, 0), 0);
  const clips = groups.reduce((a, g) => a + g.texts.length, 0);
  console.log(`${groups.length} files, ${clips} clips, ${chars.toLocaleString()} characters, voice "${VOICE}", model ${MODEL}.`);
  console.log("Check current OpenAI speech pricing for the cost of this many characters.");
  if (args.dry) return;
  if (!args.yes) { console.log("\nAdd --yes to record. Already-recorded parts are cached in .narration-cache and are not paid for twice."); return; }
  checkFfmpeg();
  mkdirSync(OUT, { recursive: true });
  const idxFile = path.join(OUT, "index.js");
  let index = { voice: VOICE, model: MODEL, clips: {} };
  if (args.only && existsSync(idxFile)) {
    try { index = JSON.parse(readFileSync(idxFile, "utf8").replace(/^window\.HEARTWOOD_AUDIO = /, "").replace(/;\s*$/, "")); } catch {}
  } else if (!args.only) {
    readdirSync(OUT).filter(f => f.endsWith(".mp3")).forEach(f => rmSync(path.join(OUT, f)));
  }
  let n = 0;
  for (const grp of groups) {
    const parts = [], meta = []; let off = 0;
    for (const t of grp.texts) {
      const { mp3, sec } = await renderClip(t, VOICE);
      parts.push(mp3); meta.push([off, mp3.length, Math.round(sec * 10) / 10]); off += mp3.length;
    }
    writeFileSync(path.join(OUT, grp.g + ".mp3"), Buffer.concat(parts));
    index.clips[grp.g] = meta;
    index.voice = VOICE; index.model = MODEL; index.made = new Date().toISOString().slice(0, 10);
    writeFileSync(idxFile, "window.HEARTWOOD_AUDIO = " + JSON.stringify(index) + ";\n");
    console.log(`✓ ${++n}/${groups.length} ${grp.g}`);
  }
  console.log("\nDone. Run `npx cap sync ios` so the app picks up the new audio.");
}

(args.samples ? samples() : all()).catch(e => { console.error("\n" + e.message); process.exit(1); });
