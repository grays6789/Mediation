// Builds www/content.js (everything the app shows and the narrator says) from the
// original Heartwood content (content/original.json) plus the newer material in
// content/additions.js, and writes the list of narration to record.
// usage: node tools/build-content.mjs content/original.json content/additions.js www build/manifest.json
//   (or: npm run content)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import vm from "node:vm";
import path from "node:path";

const [origFile, newFile, outDir, manifestFile = "build/manifest.json"] = process.argv.slice(2);
const orig = JSON.parse(readFileSync(origFile, "utf8"));
const neu = vm.runInNewContext(readFileSync(newFile, "utf8") + "\n;({NEW_MEDS, NEW_PATH, CUES})", {});

/* Narrators. Each collection has its own voice, so courses feel like they come from
   different teachers. engine is the Kokoro voice used to record. Only Kokoro's strongest voices are used,
   because its weaker ones sound noticeably synthetic. */
const VOICES = {
  willow:  {name:"Willow",  desc:"Warm and unhurried", engine:"af_heart", lang:"en-us"},
  rowan:   {name:"Rowan",   desc:"Soft, gentle British", engine:"bf_emma", lang:"en-gb"},
  linden:  {name:"Linden",  desc:"Calm and steady", engine:"am_michael", lang:"en-us"},
  juniper: {name:"Juniper", desc:"Clear and reassuring", engine:"af_bella", lang:"en-us"},
  hazel:   {name:"Hazel",   desc:"Hushed, for night", engine:"af_nicole", lang:"en-us"}
};

const CATS = [
  {id:"mind",    name:"Mindfulness", voice:"willow", desc:"Everyday mindfulness: breath, body, sounds, thoughts and feelings, and short resets for busy days.", art:"mist"},
  {id:"calm",    name:"Calm and focus", voice:"willow", desc:"Settling the mind and the body with the breath.", art:"lake"},
  {id:"insight", name:"Insight", voice:"linden", desc:"Seeing change, feeling and not-self for yourself.", art:"ridge"},
  {id:"heart",   name:"The heart", voice:"rowan", desc:"Kindness, compassion, joy, balance, gratitude and forgiveness.", art:"bloom"},
  {id:"reflect", name:"The great reflections", voice:"juniper", desc:"Precious life, death, action, and what is enough.", art:"dusk"},
  {id:"path",    name:"The Buddha's path", voice:"juniper", desc:"The core teachings, turned into practice.", art:"path"},
  {id:"life",    name:"Hard moments", voice:"juniper", desc:"Morning intentions, anger, fear, pain, and thoughts that will not stop.", art:"tide"},
  {id:"sleep",   name:"Sleep", voice:"hazel", desc:"Wind down, let the day go, and drift off.", art:"night"}
];

/* Which guidance cues each practice uses, and how often the voice should check in
   (seconds of quiet between spoken lines at the "balanced" setting). */
const FAMILY = {
  anapana:"breath", counting:"count", joybreath:"breath", walking:"walk", justsitting:"open",
  bodyscan:"sweep", noting:"note", anicca:"insight", vedana:"insight", elements:"insight", citta:"mind",
  anatta:"insight", bahiya:"open", interdep:"reflect", tilopa:"open",
  refuge:"reflect", fourtruths:"reflect", precepts:"reflect", effort:"breath", paramis:"reflect", hindrances:"mind",
  precious:"reflect", death9:"reflect", maranasati:"breath", fiverem:"reflect", charnel:"reflect", mirror:"reflect", winds:"reflect", contentment:"reflect",
  metta:"heart", karuna:"heart", mudita:"heart", upekkha:"heart", tonglen:"tonglen", forgiveness:"heart", gratitude:"heart", goodness:"heart", bodhicitta:"heart",
  intention:"reflect", sleep:"sleep", thoughts:"mind", patience:"calm", fear:"calm", illness:"calm",
  arrive:"breath", bodycheck:"sweep", sounds:"sound", clouds:"mind", rain:"calm", breathspace:"breath", stop:"calm",
  eating:"eat", open:"open", ground:"calm", sleepscan:"sleep", countdown:"sleep"
};
const PACE = {sweep:30, note:35, walk:40, count:45, eat:30, calm:40, heart:40, tonglen:35, breath:50, sound:50, mind:50, insight:55, sleep:55, reflect:65, open:100};

const MOVE_TO_SLEEP = new Set(["sleep"]);
const meds = [];
const origCats = new Set(["calm","insight","path","reflect","heart","life"]);
orig.MEDS.forEach(m => {
  const x = {...m};
  if (MOVE_TO_SLEEP.has(x.id)) x.cat = "sleep";
  if (!origCats.has(m.cat)) throw new Error("unexpected category " + m.cat);
  meds.push(x);
});
neu.NEW_MEDS.forEach(m => meds.push({...m}));
meds.forEach(m => {
  m.fam = FAMILY[m.id]; if (!m.fam) throw new Error("no cue family for " + m.id);
  m.pace = PACE[m.fam];
  m.voice = m.voice || CATS.find(c => c.id === m.cat).voice;
  if (m.cat === "sleep") m.durs = [10, 20, 30];
  else if (m.short) m.durs = [3, 5, 10];
  else if (m.id === "eating") m.durs = [5, 10, 15];
  else m.durs = [5, 10, 15, 20, 30, 45, 60];
});
// Order: by category order, keeping each category's original order.
const order = []; CATS.forEach(c => meds.filter(m => m.cat === c.id).forEach(m => order.push(m)));
if (order.length !== meds.length) throw new Error("some meditations lost a category");

const PATH_VOICE = {learn:"willow", path:"juniper", insight:"linden", four:"juniper", heart:"rowan", steady:"juniper", mindful:"willow"};
const paths = [neu.NEW_PATH, ...orig.PATHS].map(p => ({...p, voice: PATH_VOICE[p.id]}));
paths.forEach(p => p.days.forEach(d => d.sits.forEach(id => { if (!order.find(m => m.id === id)) throw new Error("path " + p.id + " uses missing " + id); })));
const NEEDS = [["Feel calmer now","ground"],["A short reset","breathspace"],["Start the day","intention"],["Stop a looping thought","thoughts"],["Meet a hard feeling","rain"],["Cool anger","patience"],["Face a fear","fear"],["Be with pain or illness","illness"],["Be kinder to myself","goodness"],["Feel grateful","gratitude"],["Remember what matters","death9"],["Fall asleep","sleepscan"]];
NEEDS.forEach(n => { if (!order.find(m => m.id === n[1])) throw new Error("need uses missing " + n[1]); });

const SAMPLE = "Feel the breath coming in. Feel the breath going out. ~ Nothing to achieve. Only this breath to know.";
const content = {VOICES, CATS, MEDS: order, PATHS: paths, NEEDS, SAYINGS: orig.SAYINGS, CUES: neu.CUES, SAMPLE};

mkdirSync(outDir, { recursive: true });
writeFileSync(path.join(outDir, "content.js"), "/* Heartwood content: every practice, course, teaching and narration line. Generated by tools/build-content.mjs. */\nwindow.HW_CONTENT = " + JSON.stringify(content) + ";\n");

// Narration manifest
const groups = [];
order.forEach(m => groups.push({g: "m-" + m.id, voice: m.voice, texts: m.s.map(x => x[1])}));
paths.forEach(p => p.days.forEach(d => groups.push({g: `t-${p.id}-${d.n}`, voice: p.voice, texts: d.talk})));
const famVoices = new Set(order.map(m => m.fam + "|" + m.voice));
[...famVoices].sort().forEach(k => { const [f, v] = k.split("|"); groups.push({g: `c-${f}-${v}`, voice: v, texts: neu.CUES[f]}); });
Object.keys(VOICES).forEach(v => groups.push({g: "x-" + v, voice: v, texts: [SAMPLE]}));
mkdirSync(path.dirname(manifestFile), {recursive: true});
writeFileSync(manifestFile, JSON.stringify({voices: VOICES, groups}, null, 1));
const chars = groups.reduce((a, g) => a + g.texts.join(" ").length, 0);
console.log(`${order.length} practices, ${paths.length} courses, ${groups.length} narration groups, ${chars} characters`);
console.log(CATS.map(c => c.id + ":" + order.filter(m => m.cat === c.id).length).join(" "));
