import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";
// Clicks through every screen, practice, length, course day and talk in a simulated browser.
// usage: node tools/test-app.mjs www   (needs: npm install)
const APP = path.resolve(process.argv[2] || "www");
const errors = [];
const html = fs.readFileSync(APP + "/index.html", "utf8").replace(/<script[^>]*><\/script>/g, "");
const dom = new JSDOM(html, { url: "https://example.test/", runScripts: "outside-only", pretendToBeVisual: true });
const w = dom.window;
w.addEventListener("error", e => errors.push("window error: " + e.message));
w.console.error = (...a) => errors.push("console.error: " + a.join(" "));
w.matchMedia = () => ({ matches: false, addEventListener() {} });
w.scrollTo = () => {};
w.Element.prototype.scrollIntoView = () => {};
w.confirm = () => true;
let blobs = [];
w.URL.createObjectURL = b => { blobs.push(b); return "blob:https://example.test/" + blobs.length; };
w.URL.revokeObjectURL = () => {};
class FakeAudio extends w.EventTarget {
  constructor() { super(); this._src = ""; this.paused = true; this.currentTime = 0; this.loop = false; this.volume = 1; this.preload = ""; this.attrs = {}; }
  set src(v) { this._src = v; this.attrs.src = v; } get src() { return this._src; }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } removeAttribute(k) { delete this.attrs[k]; if (k === "src") this._src = ""; }
  load() {} play() { this.paused = false; this.dispatchEvent(new w.Event("play")); return Promise.resolve(); }
  pause() { if (!this.paused) { this.paused = true; this.dispatchEvent(new w.Event("pause")); } }
}
w.Audio = FakeAudio;
const fetched = [];
let A;
w.fetch = async url => {
  fetched.push(url);
  const m = /^audio\/(.+)\.mp3$/.exec(url), b = /^sounds\/bell-(\w+)\.mp3$/.exec(url);
  let n;
  if (m) { const c = A.clips[m[1]]; if (!c) return { ok: false, status: 404 }; const last = c[c.length - 1]; n = last[0] + last[1]; }
  else if (b) n = A.bells[b[1]] * (A.frameBytes || 192);
  else return { ok: false, status: 404 };
  return { ok: true, arrayBuffer: async () => new ArrayBuffer(n) };
};
const run = f => w.eval(fs.readFileSync(f, "utf8"));
run(APP + "/content.js");
run(APP + "/audio/index.js");
A = w.HW_AUDIO;
run(APP + "/engine.js");
run(APP + "/app.js");
const d = w.document, H = w.HW_APP, C = w.HW_CONTENT;
const tick = () => new Promise(r => setTimeout(r, 0));
const click = sel => { const el = typeof sel === "string" ? d.querySelector(sel) : sel; if (!el) throw new Error("missing " + sel); el.dispatchEvent(new w.MouseEvent("click", { bubbles: true })); };
const assert = (c, msg) => { if (!c) errors.push("assert: " + msg); };
const text = () => d.querySelector("#app").textContent;

// onboarding
assert(d.querySelector(".onb"), "onboarding shows");
click('[data-a="onb"][data-v="1"]');
click('[data-a="goal"][data-v="sleep"]'); click('[data-a="goal"][data-v="learn"]');
click('[data-a="onb"][data-v="2"]');
assert(d.querySelector('[data-a="onbdone"]').disabled, "done disabled before experience");
click('[data-a="exp"][data-v="new"]'); click('[data-a="onbdone"]');
assert(!d.querySelector(".onb"), "onboarding closed");
assert(H.state().goals.join() === "sleep,learn", "goals saved " + H.state().goals.join());

for (const t of ["today", "explore", "courses", "timer", "you"]) { click(`.tab[data-t="${t}"]`); assert(d.querySelector(".view"), "view " + t); assert(!/undefined|NaN|\[object/.test(text()), "bad text in " + t + ": " + (text().match(/.{30}(undefined|NaN|\[object).{20}/) || [""])[0]); }

// Local bookmarks and shortcuts.
click('.tab[data-t="today"]');
click('[data-a="needs"]');
assert(d.querySelectorAll(".shelf .item").length === C.NEEDS.length, "all intentions");
click('.shelf .item');
click('[data-a="bookmark"]');
assert(JSON.parse(w.localStorage.getItem("heartwood.v2")).saved.length === 1, "bookmark persisted");
click('[data-a="back"]'); click('[data-a="back"]'); click('[data-a="saved"]');
assert(d.querySelectorAll(".shelf .item").length === 1, "one bookmark");
click(".shelf .item"); click('[data-a="bookmark"]'); click('[data-a="back"]');
assert(!d.querySelector(".shelf .item"), "removed bookmark");
for (const v in C.VOICES) {
  const sample = H.engine.planSample(v);
  const result = await H.assemble(sample);
  assert(Math.abs(sample.length-result.length)<.025, "sample length "+v);
  assert(result.caps.length===4, "sample caption count "+v);
  assert(result.caps.map(c=>c.text).join(" ")===C.SAMPLE.replace(/ ~ /g," "), "sample text "+v);
}
blobs.length=0;
// explore: categories and search
click('.tab[data-t="explore"]');
for (const c of C.CATS) { click(`[data-a="cat"][data-id="${c.id}"]`); assert(d.querySelectorAll(".grid .card").length === C.MEDS.filter(m => m.cat === c.id).length, "cat grid " + c.id); }
const q = d.querySelector("#q"); q.value = "anger"; q.dispatchEvent(new w.Event("input")); assert(d.querySelectorAll("#exbody .item").length > 0, "search anger");
q.value = "metta"; q.dispatchEvent(new w.Event("input"));
assert(d.querySelector('[data-id="metta"]'), "unaccented search");
q.value = "Hazel"; q.dispatchEvent(new w.Event("input"));
assert(d.querySelectorAll('#exbody .item[data-a="med"]').length===3, "guide search");
q.value = "zzzz"; q.dispatchEvent(new w.Event("input")); assert(/Nothing matches/.test(d.querySelector("#exbody").textContent), "empty search");
q.value = ""; q.dispatchEvent(new w.Event("input"));

// every practice: detail page, every length and guidance, play, end
let sessions = 0;
for (const m of C.MEDS) {
  H.nav.stack = [{ type: "med", id: m.id }]; H.render();
  assert(d.querySelector(".dbody h1").textContent === m.title, "detail " + m.id);
  assert(!/undefined|NaN/.test(text()), "bad text detail " + m.id);
  const lens = [...d.querySelectorAll('[data-a="dmin"]')].map(b => +b.dataset.v);
  assert(d.querySelector(".voicechip").dataset.v===m.voice, "preview voice "+m.id);
  assert(fs.existsSync(path.join(APP,d.querySelector(".dhero img").getAttribute("src"))), "cover "+m.id);
  assert(lens.length > 0, "lengths " + m.id);
  for (const min of lens) for (const g of ["more", "balanced", "spacious"]) {
    const plan = H.engine.planMed(m, min, g);
    let prev = 0; for (const e of plan.events) { if (e.t < prev - 0.05) errors.push(`overlap ${m.id} ${min} ${g} at ${e.t}`); prev = e.t + e.d; if (!e.bell && !(A.clips[e.g] && A.clips[e.g][e.i])) errors.push("no clip " + e.g + " " + e.i); }
    if (plan.length < min * 60 - 1) errors.push(`short ${m.id} ${min}: ${plan.length}`);
    if (plan.length > min * 60 + 60) errors.push(`long ${m.id} ${min}: ${plan.length.toFixed(0)}`);
    // longest silence between voice events
    const v = plan.events.filter(e => !e.bell); let gap = 0;
    for (let i = 1; i < v.length; i++) gap = Math.max(gap, v[i].t - (v[i - 1].t + v[i - 1].d));
    const lim = m.cat === "sleep" ? 1e9 : plan.pace * 2.2 + 10;
    if (gap > lim && !(m.cat === "sleep")) errors.push(`gap ${m.id} ${min} ${g}: ${gap.toFixed(0)}s (pace ${plan.pace.toFixed(0)})`);
  }
  click(`[data-a="dmin"][data-v="${lens[lens.length - 1]}"]`);
  click(`[data-a="damb"][data-id="${m.id}"][data-v="rain"]`);
  click(`[data-a="begin"]`);
  await tick(); await tick(); await tick();
  const s = H.session();
  assert(s && s.state === "playing", "playing " + m.id + " " + (s && s.state) + " " + (s && s.err));
  assert(d.querySelector(".player #pmain"), "player controls " + m.id);
  assert(Math.abs(s.plan.length-s.length)<.05, "audio matches plan "+m.id);
  assert(s.caps.every((c,i)=>c.a<c.b && (!i || s.caps[i-1].b<=c.a)), "captions ordered "+m.id);
  sessions++;
  // pause/resume/seek
  click("#pmain"); assert(H.session().state === "paused", "paused"); click("#pmain"); assert(H.session().state === "playing", "resumed");
  click('[data-a="pseek"][data-v="15"]');
  click('[data-a="pclose"]');
  blobs.length=0;
  if (d.querySelector(".finish")) click('[data-a="fsave"]');
  assert(!d.querySelector(".player"), "player closed " + m.id);
}

// a full session with captions and finish + journal
const m0 = C.MEDS.find(m => m.id === "arrive");
H.nav.stack = [{ type: "med", id: "arrive" }]; H.render();
click('[data-a="dmin"][data-v="10"]'); click('[data-a="begin"]'); await tick(); await tick(); await tick();
const s0 = H.session();
// size check: blob length matches plan
const blob = blobs[blobs.length - 1];
assert(Math.abs(blob.size / (A.frameBytes || 192) * 0.024 - s0.length) < 0.05, "blob length " + blob.size);
assert(Math.abs(s0.length - (600 + 13)) < 30, "length about 10 min " + s0.length);
// captions show at a voice clip
H.end(true);
assert(d.querySelector(".finish"), "finish shows");
click('[data-a="mood"][data-v="calm"]'); const jt = d.querySelector("#jt"); jt.value = "Felt the breath"; jt.dispatchEvent(new w.Event("input")); click('[data-a="fsave"]');
assert(H.state().journal.length === 1 && H.state().journal[0].mood === "calm", "journal saved");
assert(H.state().log.length >= 1, "log");

// timer
click('.tab[data-t="timer"]'); click('[data-a="tmin"][data-v="20"]'); click('[data-a="tevery"][data-v="5"]'); click('[data-a="tamb"][data-v="ocean"]');
click('[data-a="tstep"][data-v="1"]'); assert(H.state().set.tmin === 25, "tstep up " + H.state().set.tmin);
click('[data-a="tstep"][data-v="-1"]'); click('[data-a="tstep"][data-v="-1"]'); assert(H.state().set.tmin === 15, "tstep down " + H.state().set.tmin);
click('[data-a="tstart"]'); await tick(); await tick(); await tick();
assert(H.session() && H.session().state === "playing", "timer playing");
const tb = blobs[blobs.length - 1]; assert(Math.abs(tb.size / (A.frameBytes || 192) * 0.024 - (15 * 60 + A.bells.end * 0.024)) < 0.1, "timer length " + tb.size / (A.frameBytes || 192) * 0.024);
H.end(true); if (d.querySelector(".finish")) click('[data-a="fsave"]');

// courses: every day, talk and sittings
for (const p of C.PATHS) {
  H.nav.stack = [{ type: "course", id: p.id }]; H.render();
  assert(d.querySelectorAll(".day").length === p.days.length, "days " + p.id);
  for (const dd of p.days) {
    H.nav.stack = [{ type: "course", id: p.id }, { type: "day", id: p.id, n: dd.n }]; H.render();
    assert(!/undefined|NaN/.test(text()), "bad text day " + p.id + dd.n);
    const steps = d.querySelectorAll(".step"); assert(steps.length === 1 + dd.sits.length, "steps " + p.id + dd.n);
    click('[data-a="talk"]'); await tick(); await tick(); await tick();
    assert(H.session() && H.session().kind === "talk" && d.querySelectorAll(".reader p").length === dd.talk.length, "talk " + p.id + dd.n + " " + (H.session() && H.session().state));
    H.end(true);
    for (let i = 0; i < dd.sits.length; i++) { H.render(); click(`[data-a="sit"][data-i="${i}"]`); await tick(); await tick(); await tick(); assert(H.session() && H.session().state === "playing", "sit " + p.id + dd.n + i); H.end(true); if (d.querySelector(".finish")) click('[data-a="fsave"]'); }
  }
  H.nav.stack = [{ type: "course", id: p.id }]; H.render();
  assert(/finished this course/.test(text()), "course complete " + p.id);
}
// you, voices, about, journal, reset
click('.tab[data-t="you"]'); assert(/Day streak/.test(text()), "you stats");
click('[data-a="voices"]'); assert(d.querySelectorAll('[data-a="sample"]').length === Object.keys(C.VOICES).length && Object.keys(C.VOICES).length === 5, "voices");
click('[data-a="sample"][data-v="willow"]'); await tick(); await tick();
click('[data-a="back"]'); click('[data-a="about"]'); assert(/Kokoro/.test(text()), "about");
click('[data-a="back"]'); click('[data-a="theme"][data-v="dark"]'); assert(d.documentElement.dataset.theme === "dark", "dark");
click('[data-a="reset"]'); click('[data-a="reset"]'); assert(H.state().log.length === 0 && H.state().onboarded, "reset");
click('.tab[data-t="today"]'); click('[data-a="pick"]'); await tick(); await tick(); await tick(); assert(H.session(), "today pick plays"); H.end(false);
console.log("sessions:", sessions, "fetches:", fetched.length);
console.log(errors.length ? errors.slice(0, 60).join("\n") + "\n" + errors.length + " problems" : "ALL OK");
if (errors.length) process.exitCode = 1;
