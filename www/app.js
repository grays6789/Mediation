/* Heartwood 2 — app */
(function () {
  "use strict";
  var C = window.HW_CONTENT, A = window.HW_AUDIO || { clips: {}, bells: null, silence: "" };
  var E = window.HW_ENGINE(C, A);
  (function () { var dc = {}, raw = E.durations; E.durations = function (m) { return dc[m.id] || (dc[m.id] = raw(m)); }; })();
  var MED = {}, CAT = {}, PATH = {}, VOICE = C.VOICES;
  C.MEDS.forEach(function (m) { MED[m.id] = m; });
  C.CATS.forEach(function (c) { CAT[c.id] = c; });
  C.PATHS.forEach(function (p) { PATH[p.id] = p; });
  var LEVELS = { light: 15, standard: 30, full: 60 };
  var SIT_LABELS = ["Morning", "Afternoon", "Evening"];
  var GUIDE_LABEL = { more: "More", balanced: "Balanced", spacious: "Spacious" };
  var AMBIENT = [["none", "None"], ["rain", "Rain"], ["ocean", "Ocean"], ["stream", "Stream"], ["night", "Night"]];
  var MOODS = [["restless", "Restless"], ["low", "Low"], ["okay", "Okay"], ["calm", "Calm"], ["peaceful", "Peaceful"]];
  var GOALS = [["calm", "Feel calmer", "lake"], ["sleep", "Sleep better", "night"], ["focus", "Focus and clarity", "mist"], ["kind", "Be kinder to myself and others", "bloom"], ["learn", "Learn what the Buddha taught", "path"], ["hard", "Handle hard moments", "tide"]];

  /* ---------------- utilities ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function paras(t) { return String(t).split(" ~ ").map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
  function plain(t) { return String(t).replace(/ ~ /g, " "); }
  function dkey(t) { var d = new Date(t); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function clock(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function hm(min) { min = Math.round(min); var h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + m + " min" : "") : m + " min"; }
  function noop() {}

  /* ---------------- icons ---------------- */
  var P = {
    bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z"/>',
    adjust: '<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>',
    path: '<path d="M6 21c0-4 12-5 12-9S9 8 9 4.5"/><circle cx="9" cy="3.5" r="1.2"/><circle cx="6" cy="21" r="1.2"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.3-6 8-6s6.8 2 8 6"/>',
    play: '<path d="M7 4.8v14.4a1 1 0 0 0 1.5.9l11.3-7.2a1 1 0 0 0 0-1.7L8.5 3.9A1 1 0 0 0 7 4.8z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
    back15: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4 3.5v4h4"/><text x="12" y="15.2" font-size="6.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="Instrument Sans,system-ui" font-weight="700">15</text>',
    fwd15: '<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5"/><path d="M20 3.5v4h-4"/><text x="12" y="15.2" font-size="6.6" text-anchor="middle" fill="currentColor" stroke="none" font-family="Instrument Sans,system-ui" font-weight="700">15</text>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    wave: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19 14 10"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    book: '<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    cc: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M10.5 10.3a2.2 2.2 0 1 0 0 3.4M17 10.3a2.2 2.2 0 1 0 0 3.4"/>',
    heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    flame: '<path d="M12 21c3.9 0 6.5-2.6 6.5-6.2 0-3.7-2.8-5.9-4.2-9.3-1.6 2.3-2.2 3.7-2.4 5.3-1.2-1-1.9-2.2-2.1-3.6C7.3 9.6 5.5 12 5.5 14.8 5.5 18.4 8.1 21 12 21z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'
  };
  function ic(n, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + "</svg>"; }
  var MOOD_IC = {
    restless: '<circle cx="12" cy="12" r="9"/><path d="M8 15.5c1.3-1 2.7 1 4 0s2.7 1 4 0M8.5 9.5l2 1M15.5 9.5l-2 1"/>',
    low: '<circle cx="12" cy="12" r="9"/><path d="M8.5 16c2-2 5-2 7 0M9 10h.01M15 10h.01"/>',
    okay: '<circle cx="12" cy="12" r="9"/><path d="M8.5 15h7M9 10h.01M15 10h.01"/>',
    calm: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c2 2 5 2 7 0M8.5 10.2c.8-.8 1.7-.8 2.5 0M13 10.2c.8-.8 1.7-.8 2.5 0"/>',
    peaceful: '<circle cx="12" cy="12" r="9"/><path d="M8 14c2.2 3 5.8 3 8 0M8.3 10.6c.9.9 2 .9 2.9 0M12.8 10.6c.9.9 2 .9 2.9 0"/>'
  };
  function moodIc(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' + MOOD_IC[k] + "</svg>"; }
  var LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="currentColor" opacity=".14"/><path d="M16 26V14M16 18c-4 0-6.5-2.8-6.5-6.5C13.5 11.5 16 14 16 18zM16 15.5c3.4 0 5.8-2.4 5.8-5.8-3.4 0-5.8 2.4-5.8 5.8z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Each image follows the subject from discovery to the lock screen.
  var collections = { mist:0, lake:1, ridge:2, bloom:3, dusk:4, path:5, tide:6, night:7 };
  var illustrations = {
    welcome:"cedar", arrive:"cedar", timer:11, bodycheck:17, sounds:11, clouds:9,
    rain:27, breathspace:13, stop:30, eating:10, open:2, ground:8,
    anapana:1, counting:18, joybreath:9, walking:12, justsitting:19,
    bodyscan:2, noting:16, anicca:4, vedana:6, elements:28, citta:22,
    anatta:9, bahiya:11, interdep:8, tilopa:2,
    metta:3, karuna:25, mudita:24, upekkha:17, tonglen:13, forgiveness:4,
    gratitude:14, goodness:20, bodhicitta:0, precious:16, death9:21, maranasati:13,
    fiverem:5, charnel:4, mirror:22, winds:23, contentment:30,
    refuge:5, fourtruths:2, precepts:18, effort:12, paramis:20, hindrances:6,
    intention:14, thoughts:9, patience:6, fear:26, illness:30,
    sleep:15, sleepscan:7, countdown:31,
    "course-mindful":28, "course-learn":19, "voice-willow":1, "voice-linden":2,
    "voice-hazel":7, "voice-rowan":3, "voice-juniper":5
  };
  function artwork(key, seed) {
    var n = illustrations[seed] == null ? collections[key] : illustrations[seed];
    return "art/" + String(n).padStart(2, "0") + ".webp";
  }
  function art(key, seed) {
    return '<img alt="" draggable="false" src="' + artwork(key, seed) + '">';
  }
  function artBox(key, seed, cls) { return '<div class="art ' + (cls || "") + '">' + art(key, seed) + "</div>"; }
  function medArt(m) { return CAT[m.cat] ? CAT[m.cat].art : "mist"; }

  /* ---------------- saved state ---------------- */
  var KEY = "heartwood.v2", OLDKEY = "heartwood.v1";
  function fresh() {
    return { v: 2, onboarded: false, goals: [], saved: [], exp: "", log: [], done: {}, journal: [], active: "",
      set: { theme: "auto", guide: "balanced", captions: true, ambient: "none", level: "standard", tmin: 10, tevery: 0, tamb: "none", last: {} } };
  }
  function merge(r) {
    var s = fresh();
    if (!r || typeof r !== "object") return s;
    ["onboarded", "goals", "saved", "exp", "log", "done", "journal", "active"].forEach(function (k) { if (r[k] != null) s[k] = r[k]; });
    if (r.set) for (var k in s.set) if (r.set[k] != null) s.set[k] = r.set[k];
    s.saved = Array.isArray(s.saved) ? s.saved.filter(function (id) { return !!MED[id]; }) : [];
    if (!Array.isArray(s.log)) s.log = [];
    if (!Array.isArray(s.journal)) s.journal = [];
    if (typeof s.done !== "object" || !s.done) s.done = {};
    return s;
  }
  var S = (function () {
    try {
      var r = JSON.parse(localStorage.getItem(KEY) || "null");
      if (r) return merge(r);
      var o = JSON.parse(localStorage.getItem(OLDKEY) || "null");
      if (o && o.v === 1) {
        var s = merge({ log: o.log, done: o.done, active: o.active });
        if (o.set && LEVELS[o.set.level]) s.set.level = o.set.level;
        if (s.log.length) s.onboarded = true;
        return s;
      }
    } catch (e) {}
    return fresh();
  })();
  var Prefs = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences;
  function save() {
    if (S.log.length > 2000) S.log = S.log.slice(-2000);
    if (S.journal.length > 1000) S.journal = S.journal.slice(-1000);
    var j = JSON.stringify(S);
    try { localStorage.setItem(KEY, j); } catch (e) {}
    if (Prefs) try { Prefs.set({ key: KEY, value: j }).catch(noop); } catch (e) {}
  }
  if (Prefs) {
    // The native store survives the web view clearing its own storage.
    try {
      Prefs.get({ key: KEY }).then(function (r) {
        if (r && r.value && !localStorage.getItem(KEY)) { S = merge(JSON.parse(r.value)); save(); applyTheme(); render(); }
      }).catch(noop);
    } catch (e) {}
  }

  /* ---------------- progress helpers ---------------- */
  function minutesTotal() { return S.log.reduce(function (s, e) { return s + (+e.min || 0); }, 0); }
  function daysSet() { var o = {}; S.log.forEach(function (e) { o[dkey(e.t)] = (o[dkey(e.t)] || 0) + (+e.min || 0); }); return o; }
  function streak() {
    var ds = daysSet(), n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
    if (!ds[dkey(d)]) d.setDate(d.getDate() - 1);
    while (ds[dkey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function longest() {
    var keys = Object.keys(daysSet()).map(function (k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12).getTime(); }).sort(function (a, b) { return a - b; });
    var best = 0, cur = 0, prev = null;
    keys.forEach(function (t) { cur = prev != null && Math.round((t - prev) / 864e5) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = t; });
    return best;
  }
  function doneMed(id) { return S.log.some(function (e) { return e.m === id; }); }
  var pkey = function (p, n, suf) { return (p.id === "insight" ? "" : p.id + ".") + "d" + n + suf; };
  function pathMin(p) { return p.levels ? (LEVELS[S.set.level] || 30) : p.min; }
  function dayItems(p, d) {
    var list = [{ k: pkey(p, d.n, "t"), type: "talk" }];
    d.sits.forEach(function (m, i) { list.push({ k: pkey(p, d.n, "s" + i), type: "sit", i: i, m: m, label: d.sits.length > 1 ? SIT_LABELS[i] + " sitting" : "Sitting" }); });
    return list;
  }
  function dayFrac(p, d) { var it = dayItems(p, d); return it.filter(function (x) { return S.done[x.k]; }).length / it.length; }
  function curDay(p) { return p.days.filter(function (d) { return dayFrac(p, d) < 1; })[0] || null; }
  function started(p) { return p.days.some(function (d) { return dayFrac(p, d) > 0; }); }
  function pathFrac(p) { return p.days.reduce(function (s, d) { return s + dayFrac(p, d); }, 0) / p.days.length; }
  function activePath() {
    var a = PATH[S.active];
    if (a && started(a) && curDay(a)) return a;
    return C.PATHS.filter(function (p) { return started(p) && curDay(p); })[0] || null;
  }
  function nextItem(p, d) { return dayItems(p, d).filter(function (x) { return !S.done[x.k]; })[0]; }
  function talkMinutes(p, d) { var pl = E.planTalk(p.id, d.n, d.talk); return Math.max(1, Math.round(pl.length / 60)); }

  /* ---------------- navigation ---------------- */
  var nav = { tab: "today", stack: [], scroll: {} };
  var ui = { cat: "all", q: "", detail: {}, onb: 0, finish: null, toastT: null };
  function go(page) {
    nav.scroll[nav.stack.length] = window.scrollY;
    if (!nav.stack.length) nav.rows = Array.from(document.querySelectorAll(".row"), function (row) { return row.scrollLeft; });
    nav.stack.push(page); render(); window.scrollTo(0, 0);
  }
  function back() {
    nav.stack.pop(); render();
    if (!nav.stack.length && nav.rows) document.querySelectorAll(".row").forEach(function (row,i) { row.scrollLeft = nav.rows[i] || 0; });
    var y = nav.scroll[nav.stack.length] || 0; window.scrollTo(0, y);
  }
  function tab(t) {
    if (t === "explore" && nav.tab !== t) { ui.cat = "all"; ui.q = ""; }
    if (nav.tab === t && !nav.stack.length) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    nav.tab = t; nav.stack = []; render(); window.scrollTo(0, 0);
  }

  /* ---------------- theme ---------------- */
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function applyTheme() {
    var t = S.set.theme === "auto" ? (mq && mq.matches ? "dark" : "light") : S.set.theme;
    document.documentElement.setAttribute("data-theme", t);
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute("content", t === "dark" ? "#0E1412" : "#FAF8F2");
  }
  if (mq && mq.addEventListener) mq.addEventListener("change", applyTheme);

  /* ---------------- pieces ---------------- */
  function medMeta(m) { var ds = E.durations(m); return (ds.length > 1 ? ds[0] + "–" + ds[ds.length - 1] + " min" : ds[0] + " min") + " · " + VOICE[m.voice].name; }
  function card(m, cls) {
    return '<button class="card ' + (cls || "") + '" data-a="med" data-id="' + m.id + '"><div style="position:relative">' + artBox(medArt(m), m.id) + (doneMed(m.id) ? '<span class="done-tick">' + ic("check") + "</span>" : "") + '</div><div class="tt">' + esc(m.title) + '</div><div class="mm">' + esc(medMeta(m)) + "</div></button>";
  }
  function item(m, extra) {
    return '<button class="item" data-a="med" data-id="' + m.id + '">' + artBox(medArt(m), m.id) + '<span class="tx"><div class="tt">' + esc(m.title) + '</div><div class="mm">' + esc(extra || m.pali || CAT[m.cat].name) + '</div><div class="mm">' + esc(medMeta(m)) + "</div></span>" + ic("right", "chev") + "</button>";
  }
  function dots(p) {
    var cur = curDay(p);
    return '<div class="dots">' + p.days.map(function (d) { return '<i class="' + (dayFrac(p, d) >= 1 ? "on" : "") + '"' + (cur && cur.n === d.n && started(p) ? ' style="background:color-mix(in srgb,currentColor 60%,transparent)"' : "") + "></i>"; }).join("") + "</div>";
  }
  function pathMeta(p) { return p.days.length + " days · " + (p.days[0].sits.length > 1 ? "three sittings a day" : pathMin(p) + " min a day"); }
  function pathArt(p) { return { mindful: "mist", learn: "lake", path: "path", insight: "ridge", four: "dusk", heart: "bloom", steady: "tide" }[p.id] || "mist"; }
  function courseCard(p) {
    var f = pathFrac(p), cur = curDay(p);
    return '<button class="hero" data-a="course" data-id="' + p.id + '" style="margin-bottom:16px">' + artBox(pathArt(p), "course-" + p.id) + '<div class="ov"></div><div class="cnt"><div style="flex:1"><div class="k">' + (f >= 1 ? "Completed" : started(p) && cur ? "Day " + cur.n + " of " + p.days.length : "Course") + '</div><div class="tt">' + esc(p.title) + '</div><div class="mm">' + esc(pathMeta(p)) + " · " + VOICE[p.voice].name + "</div>" + (started(p) ? dots(p) : "") + "</div></div></button>";
  }
  function greeting() { var h = new Date().getHours(); return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night"; }

  /* What to suggest as today's practice. */
  function todayPick() {
    var ap = activePath();
    if (ap) {
      var d = curDay(ap), it = nextItem(ap, d);
      if (it.type === "talk") return { kind: "talk", p: ap, d: d, label: "Day " + d.n + " · " + ap.title, title: d.title, meta: "Talk · " + talkMinutes(ap, d) + " min · " + VOICE[ap.voice].name, art: pathArt(ap), seed: "course-" + ap.id };
      var m = MED[it.m];
      return { kind: "sit", p: ap, d: d, i: it.i, m: m, label: "Day " + d.n + " · " + ap.title, title: m.title, meta: it.label + " · " + E.fit(m, pathMin(ap)) + " min · " + VOICE[m.voice].name, art: medArt(m), seed: m.id };
    }
    var h = new Date().getHours(), id;
    if (h >= 21 || h < 4) id = "sleepscan";
    else if (!S.log.length) id = "arrive";
    else if (h < 11) id = "intention";
    else {
      var pool = forYou().map(function (m) { return m.id; });
      var day = Math.floor(Date.now() / 864e5);
      id = pool[day % pool.length];
    }
    var mm = MED[id];
    var pmin = detailOpts(mm).min;
    return { kind: "med", m: mm, min: pmin, label: "Today's practice", title: mm.title, meta: CAT[mm.cat].name + " · " + pmin + " min · " + VOICE[mm.voice].name, art: medArt(mm), seed: mm.id };
  }
  function forYou() {
    var g = S.goals.length ? S.goals : ["calm", "focus"];
    var map = { calm: ["anapana", "ground", "rain", "joybreath"], sleep: ["sleepscan", "countdown", "sleep"], focus: ["arrive", "counting", "bodycheck", "noting"], kind: ["metta", "goodness", "karuna", "gratitude"], learn: ["fourtruths", "refuge", "anicca", "precepts"], hard: ["thoughts", "fear", "patience", "illness"] };
    var out = [];
    g.forEach(function (k) { (map[k] || []).forEach(function (id) { if (MED[id] && out.indexOf(MED[id]) < 0) out.push(MED[id]); }); });
    return out;
  }

  /* ---------------- views ---------------- */
  function viewToday() {
    var pick = todayPick(), ap = activePath(); ui.pick = pick;
    var h = '<div class="view today"><div class="top"><div><div class="eyebrow">' + esc(new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })) + '</div><h1 class="h1">' + greeting() + '</h1></div><button class="iconbtn" data-a="saved" aria-label="Saved practices">' + ic("bookmark") + '</button></div>';
    var destination = pick.kind === "med" ? 'data-a="med" data-id="' + pick.m.id + '"' : 'data-a="day" data-id="' + ap.id + '" data-n="' + pick.d.n + '"';
    h += '<div class="hero featured">' + artBox(pick.art, pick.seed) + '<div class="ov"></div><div class="k">' + ic("sun") + esc(pick.label) + '</div><div class="cnt"><button class="feature-info" ' + destination + '><div class="tt">' + esc(pick.title) + '</div><div class="mm">' + esc(pick.meta) + '</div></button><button class="play" data-a="pick" aria-label="Play ' + esc(pick.title) + '">' + ic("play") + "</button></div></div>";
    var needs = [["ground","Calm","leaf"],["breathspace","Reset","wave"],["intention","Energy","sun"],["sleepscan","Sleep","moon"],["goodness","Kindness","heart"],["thoughts","Clarity","spark"]];
    h += '<div class="sec"><div class="sechd"><h2 class="h2">What do you need?</h2><button class="link" data-a="needs">See all</button></div><div class="intentions">' + needs.map(function (n) {
      return '<button data-a="med" data-id="' + n[0] + '"><span>' + ic(n[2]) + '</span>' + n[1] + '</button>';
    }).join("") + "</div></div>";
    var picks = forYou().filter(function (m) { return m !== pick.m; });
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Picked for you</h2><button class="link" data-a="tab" data-t="explore">Explore all</button></div><div class="row">' + picks.map(function (m) { return card(m); }).join("") + "</div></div>";
    if (ap) {
      var d = curDay(ap);
      h += '<div class="sec"><div class="sechd"><h2 class="h2">Your course</h2><button class="link" data-a="tab" data-t="courses">All courses</button></div><button class="panel" data-a="course" data-id="' + ap.id + '" style="display:block;width:calc(100% - 2*var(--pad));text-align:left"><div class="eyebrow">Day ' + d.n + " of " + ap.days.length + '</div><div class="h3" style="margin-top:4px;font-size:18px">' + esc(ap.title) + '</div><div class="small" style="margin-top:2px">Today · ' + esc(d.title) + " · " + esc(d.theme) + '</div><div style="color:var(--sage)">' + dots(ap) + "</div></button></div>";
    } else {
      var sug = S.goals.indexOf("learn") >= 0 ? PATH.learn : PATH.mindful;
      h += '<div class="sec"><div class="sechd"><h2 class="h2">Start a course</h2><button class="link" data-a="tab" data-t="courses">See all</button></div>' + courseCard(sug) + "</div>";
    }
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Short on time</h2></div><div class="row">' + ["breathspace", "stop", "ground", "arrive", "sounds"].map(function (id) { return card(MED[id], "wide"); }).join("") + "</div></div>";
    var say = C.SAYINGS[Math.floor(Date.now() / 864e5) % C.SAYINGS.length];
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Words to sit with</h2></div><div class="panel"><p class="quote">“' + esc(say[0]) + '”</p><p class="small">' + esc(say[1]) + "</p></div></div>";
    h += '<div class="sec"><div class="sechd"><h2 class="h2">This week</h2></div><div class="panel"><div class="small"><b style="color:var(--ink)">' + streak() + "-day streak</b> · " + hm(minutesTotal()) + " in all</div>" + weekStrip() + "</div></div>";
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Before sleep</h2></div><div class="row">' + C.MEDS.filter(function (m) { return m.cat === "sleep"; }).map(function (m) { return card(m, "wide"); }).join("") + "</div></div>";
    return h + "</div>";
  }
  function weekStrip() {
    var ds = daysSet(), out = '<div class="week">', d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 6);
    for (var i = 0; i < 7; i++) {
      var on = !!ds[dkey(d)], today = i === 6;
      out += '<div class="wd' + (today ? " today" : "") + '"><i class="' + (on ? "on" : "") + '">' + (on ? ic("check") : "") + "</i><b>" + d.toLocaleDateString(undefined, { weekday: "narrow" }) + "</b></div>";
      d.setDate(d.getDate() + 1);
    }
    return out + "</div>";
  }

  function collection(saved) {
    var title = saved ? "Saved practices" : "What do you need?";
    var items = saved ? S.saved.map(function (id) { return item(MED[id]); }) :
      C.NEEDS.map(function (n) { return item(MED[n[1]], n[0]); });
    var empty = '<div class="panel empty">Use the bookmark on any practice to keep it here.</div><div class="wrap"><button class="btn" data-a="tab" data-t="explore">Explore practices</button></div>';
    return '<div class="page">' + pageHead(title) + '<h1 class="wrap h1">' + title +
      '</h1><div class="list shelf">' + (items.join("") || empty) + '</div></div>';
  }
  function foldText(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  }
  function viewExplore() {
    var h = '<div class="view"><div class="top"><h1 class="h1">Explore</h1></div>';
    h += '<label class="search">' + ic("search") + '<input id="q" type="search" placeholder="Search practices or guides" value="' + esc(ui.q) + '" autocomplete="off" enterkeyhint="search"><span class="sr">Search</span></label>';
    h += '<div id="exbody">' + exploreBody() + "</div>";
    return h + "</div>";
  }
  function exploreBody() {
    var q = foldText(ui.q.trim());
    if (q) {
      var words = q.split(/\s+/);
      var hit = C.MEDS.filter(function (m) {
        var hay = foldText([m.title,m.pali,m.about,CAT[m.cat].name,m.src,VOICE[m.voice].name].join(" "));
        return words.every(function (w) { return hay.indexOf(w) >= 0; });
      });
      var ph = C.PATHS.filter(function (p) { var hay = foldText(p.title + " " + p.desc + " " + VOICE[p.voice].name); return words.every(function (w) { return hay.indexOf(w) >= 0; }); });
      if (!hit.length && !ph.length) return '<div class="empty">Nothing matches “' + esc(ui.q) + '”. Try “breath”, “sleep”, “anger” or “kindness”.</div>';
      return '<div class="list">' + ph.map(function (p) { return '<button class="item" data-a="course" data-id="' + p.id + '">' + artBox(pathArt(p), "course-" + p.id) + '<span class="tx"><div class="tt">' + esc(p.title) + '</div><div class="mm">Course · ' + esc(pathMeta(p)) + "</div></span>" + ic("right", "chev") + "</button>"; }).join("") + hit.map(function (m) { return item(m); }).join("") + "</div>";
    }
    var h = '<div class="chips" role="group" aria-label="Categories"><button class="chip" data-a="cat" data-id="all" aria-pressed="' + (ui.cat === "all") + '">All</button>' + C.CATS.map(function (c) { return '<button class="chip" data-a="cat" data-id="' + c.id + '" aria-pressed="' + (ui.cat === c.id) + '">' + esc(c.name) + "</button>"; }).join("") + "</div>";
    if (ui.cat === "all") {
      C.CATS.forEach(function (c) {
        var ms = C.MEDS.filter(function (m) { return m.cat === c.id; });
        h += '<div class="sec" style="margin-top:22px"><div class="sechd"><h2 class="h2">' + esc(c.name) + '</h2><button class="link" data-a="cat" data-id="' + c.id + '">See all ' + ms.length + "</button></div><div class=\"row\">" + ms.map(function (m) { return card(m); }).join("") + "</div></div>";
      });
    } else {
      var c = CAT[ui.cat];
      h += '<div class="wrap" style="margin:14px 0 18px"><p class="sub">' + esc(c.desc) + '</p><div class="small" style="margin-top:6px">Guided by ' + esc(VOICE[c.voice].name) + "</div></div>";
      h += '<div class="grid">' + C.MEDS.filter(function (m) { return m.cat === c.id; }).map(function (m) { return card(m); }).join("") + "</div>";
    }
    return h;
  }

  function viewCourses() {
    var h = '<div class="view courses"><div class="top"><div><h1 class="h1">Courses</h1><p class="sub" style="margin-top:6px">A short talk and a guided practice each day.</p></div></div>';
    var ap = activePath();
    var order = C.PATHS.slice().sort(function (a, b) { return (b === ap) - (a === ap); });
    return h + order.map(courseCard).join("") + "</div>";
  }

  function viewCourse(p) {
    var cur = curDay(p), f = pathFrac(p);
    var h = pageHead(p.title) + '<div class="dhero">' + artBox(pathArt(p), "course-" + p.id) + '<div class="fadeb"></div></div><div class="dbody"><div class="eyebrow">Course · ' + esc(pathMeta(p)) + '</div><h1 class="h1" style="margin-top:6px">' + esc(p.title) + '</h1><div class="meta"><span>' + preview(p.voice) + "</span>" + (f > 0 ? "<span>" + Math.round(f * 100) + "% done</span>" : "") + '</div><div class="prose" style="margin-top:14px">' + paras(p.desc) + "</div>";
    if (p.levels) {
      h += '<div class="opt"><div class="lbl"><span>Length of each sitting</span></div><div class="seg">' + [["light", "15 min"], ["standard", "30 min"], ["full", "60 min"]].map(function (l) { return '<button data-a="level" data-v="' + l[0] + '" aria-pressed="' + (S.set.level === l[0]) + '">' + l[1] + "</button>"; }).join("") + "</div></div>";
    }
    h += '<div style="margin-top:22px">' + (cur ? '<button class="btn" data-a="day" data-id="' + p.id + '" data-n="' + cur.n + '">' + ic("play") + (started(p) ? "Continue with day " + cur.n : "Begin day 1") + "</button>" : '<div class="note">You have finished this course. Every day stays open to revisit.</div>') + "</div></div>";
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Days</h2></div><div class="days">' + p.days.map(function (d) {
      var df = dayFrac(p, d), now = cur && cur.n === d.n && started(p);
      return '<button class="day' + (df >= 1 ? " done" : now ? " now" : "") + '" data-a="day" data-id="' + p.id + '" data-n="' + d.n + '"><span class="n">' + (df >= 1 ? ic("check") : d.n) + (df > 0 && df < 1 ? '<svg class="ring" viewBox="0 0 46 46"><circle cx="23" cy="23" r="21.5" fill="none" stroke="var(--sage)" stroke-width="2.5" stroke-dasharray="' + (135 * df).toFixed(1) + ' 200" stroke-linecap="round"/></svg>' : "") + '</span><span class="tx"><div class="tt">' + esc(d.title) + '</div><div class="mm">' + esc(d.theme) + "</div></span>" + ic("right", "chev") + "</button>";
    }).join("") + "</div></div>";
    return '<div class="page">' + h + "</div>";
  }

  function viewDay(p, d) {
    var items = dayItems(p, d);
    var h = pageHead("Day " + d.n) + '<div class="wrap" style="padding-top:6px"><div class="eyebrow">' + esc(p.title) + " · Day " + d.n + " of " + p.days.length + '</div><h1 class="h1" style="margin-top:6px">' + esc(d.title) + '</h1><p class="sub" style="margin-top:8px">' + esc(d.theme) + "</p>" + (d.refs ? '<p class="small" style="margin-top:6px">' + esc(d.refs) + "</p>" : "") + '</div><div class="list" style="margin-top:22px">';
    items.forEach(function (x) {
      var done = !!S.done[x.k];
      if (x.type === "talk") h += '<button class="step' + (done ? " done" : "") + '" data-a="talk" data-id="' + p.id + '" data-n="' + d.n + '"><span class="ic">' + ic(done ? "check" : "mic") + '</span><span class="tx"><div class="tt">Today\'s talk</div><div class="mm">Listen · ' + talkMinutes(p, d) + " min · " + esc(VOICE[p.voice].name) + "</div></span>" + ic("play", "chev") + "</button>";
      else { var m = MED[x.m]; h += '<button class="step' + (done ? " done" : "") + '" data-a="sit" data-id="' + p.id + '" data-n="' + d.n + '" data-i="' + x.i + '"><span class="ic">' + ic(done ? "check" : "leaf") + '</span><span class="tx"><div class="tt">' + esc(x.label) + ": " + esc(m.title) + '</div><div class="mm">' + E.fit(m, pathMin(p)) + " min · " + esc(VOICE[m.voice].name) + "</div></span>" + ic("play", "chev") + "</button>"; }
    });
    h += '</div><div class="wrap"><details class="fold" style="margin-top:22px"><summary>Read the talk' + ic("right") + '</summary><div class="prose">' + d.talk.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div></details>";
    d.sits.forEach(function (id) { var m = MED[id]; h += '<details class="fold"><summary>About ' + esc(m.title) + ic("right") + '</summary><div class="prose"><p>' + esc(m.about) + '</p><p class="small">' + esc(m.src) + "</p></div></details>"; });
    return '<div class="page">' + h + "</div></div>";
  }

  function detailOpts(m) {
    var o = ui.detail[m.id];
    if (!o) {
      var ds = E.durations(m), last = S.set.last[m.id];
      var def = last && ds.indexOf(last) >= 0 ? last : ds.indexOf(10) >= 0 ? 10 : ds[Math.min(1, ds.length - 1)];
      o = ui.detail[m.id] = { min: def, guide: S.set.guide, amb: m.cat === "sleep" && S.set.ambient === "none" ? "rain" : S.set.ambient };
    }
    return o;
  }
  function preview(id) {
    var active = sample.playing && sample.voice === id;
    return '<button class="voicechip" data-a="sample" data-v="' + id + '" aria-pressed="' + active + '"><i>' +
      ic(active ? "pause" : "play") + "</i>" + (active ? "Stop preview" : "Hear " + esc(VOICE[id].name)) + "</button>";
  }
  function viewMed(m) {
    var o = detailOpts(m), c = CAT[m.cat], ds = E.durations(m);
    var pace = Math.round(E.pace(m, o.min, o.guide) / 5) * 5;
    var h = pageHead(m.title, m) + '<div class="dhero">' + artBox(medArt(m), m.id) + '<div class="fadeb"></div></div><div class="dbody"><button class="eyebrow" data-a="catpage" data-id="' + c.id + '">' + esc(c.name) + '</button><h1 class="h1" style="margin-top:6px">' + esc(m.title) + "</h1>" + (m.pali ? '<div class="pali">' + esc(m.pali) + "</div>" : "") +
      '<div class="meta"><span>' + ic("clock") + esc(ds.length > 1 ? ds[0] + "–" + ds[ds.length - 1] + " min" : ds[0] + " min") + "</span>" + preview(m.voice) + (doneMed(m.id) ? "<span>" + ic("check") + "Practised</span>" : "") + "</div>";
    h += '<div class="prose intro"><p>' + esc(m.about) + '</p></div>';
    if (m.care) h += '<div class="note">This practice reflects on death. If you are grieving or feel unsteady, you may prefer a gentler practice today.</div>';
    h += '<div class="opt"><div class="lbl"><span>Length</span></div><div class="chips wrapx">' + ds.map(function (d) { return '<button class="chip" data-a="dmin" data-id="' + m.id + '" data-v="' + d + '" aria-pressed="' + (o.min === d) + '">' + d + " min</button>"; }).join("") + "</div></div>";
    h += '<div class="opt"><div class="lbl"><span>Voice guidance</span><span>' + (o.guide === "spacious" ? "More silence, " : "") + "about every " + (pace >= 60 ? (pace / 60).toFixed(pace % 60 ? 1 : 0) + " min" : pace + " sec") + '</span></div><div class="seg">' + ["more", "balanced", "spacious"].map(function (g) { return '<button data-a="dguide" data-id="' + m.id + '" data-v="' + g + '" aria-pressed="' + (o.guide === g) + '">' + GUIDE_LABEL[g] + "</button>"; }).join("") + "</div></div>";
    h += '<div class="opt"><div class="lbl"><span>Background sound</span></div><div class="chips wrapx">' + AMBIENT.map(function (a) { return '<button class="chip" data-a="damb" data-id="' + m.id + '" data-v="' + a[0] + '" aria-pressed="' + (o.amb === a[0]) + '">' + a[1] + "</button>"; }).join("") + "</div></div>";
    h += '<details class="fold" style="margin-top:24px"><summary>Read the guidance' + ic("right") + '</summary><div class="prose">' + m.s.map(function (x) { return paras(x[1]); }).join("") + "</div></details>";
    h += '<details class="fold"><summary>Source' + ic("right") + '</summary><div class="prose"><p>' + esc(m.src) + "</p></div></details>";
    h += '<details class="fold"><summary>Reflect afterwards' + ic("right") + '</summary><div class="prose"><p>' + esc(m.ask) + "</p></div></details>";
    h += '</div><div style="height:90px"></div><div class="sticky" style="bottom:calc(var(--tabh) + var(--sab));padding-bottom:12px"><button class="btn" data-a="begin" data-id="' + m.id + '">' + ic("play") + "Begin · " + o.min + " min</button></div>";
    return '<div class="page">' + h + "</div>";
  }

  function viewTimer() {
    var s = S.set;
    var interval = s.tevery < s.tmin ? s.tevery : 0;
    var h = '<div class="view timer"><div class="top"><div><h1 class="h1">Timer</h1><p class="sub" style="margin-top:6px">Set a quiet interval for yourself.</p></div></div>';
    h += '<div class="panel timerface"><div style="display:flex;align-items:center;justify-content:center;gap:22px"><button class="iconbtn" data-a="tstep" data-v="-1" aria-label="Shorter">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h12"/></svg></button><div><div style="font-family:var(--display);font-size:72px;line-height:1;font-weight:350" aria-live="polite">' + s.tmin + '</div><div class="small">' + (s.tmin === 1 ? "minute" : "minutes") + '</div></div><button class="iconbtn" data-a="tstep" data-v="1" aria-label="Longer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg></button></div>';
    h += '<div class="chips wrapx" style="justify-content:center;margin-top:20px">' + [5, 10, 15, 20, 30, 45, 60].map(function (m) { return '<button class="chip" data-a="tmin" data-v="' + m + '" aria-pressed="' + (s.tmin === m) + '">' + m + "</button>"; }).join("") + "</div></div>";
    h += '<div class="wrap"><div class="opt"><div class="lbl"><span>Interval bell</span></div><div class="seg">' + [[0, "Off"], [5, "Every 5"], [10, "Every 10"], [15, "Every 15"]].map(function (x) { return '<button data-a="tevery" data-v="' + x[0] + '" aria-pressed="' + (interval === x[0]) + '"' + (x[0] >= s.tmin ? " disabled" : "") + ">" + x[1] + "</button>"; }).join("") + "</div></div>";
    h += '<div class="opt"><div class="lbl"><span>Background sound</span></div><div class="chips wrapx">' + AMBIENT.map(function (a) { return '<button class="chip" data-a="tamb" data-v="' + a[0] + '" aria-pressed="' + (s.tamb === a[0]) + '">' + a[1] + "</button>"; }).join("") + "</div></div>";
    h += '<div style="margin-top:26px"><button class="btn" data-a="tstart">' + ic("bell") + "Start " + s.tmin + (s.tmin === 1 ? " minute" : " minutes") + "</button></div></div>";
    return h + "</div>";
  }

  function viewYou() {
    var h = '<div class="view"><div class="top"><h1 class="h1">You</h1><button class="iconbtn" data-a="saved" aria-label="Saved practices">' + ic("bookmark") + '</button></div>';
    h += '<div class="stats"><div class="stat"><b>' + streak() + '</b><span>Day streak</span></div><div class="stat"><b>' + Math.round(minutesTotal()) + '</b><span>Minutes</span></div><div class="stat"><b>' + S.log.length + "</b><span>Sessions</span></div></div>";
    var ds = daysSet(), cells = "", d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 104);
    for (var i = 0; i < 105; i++) { var v = ds[dkey(d)] || 0; cells += '<i class="' + (v >= 30 ? "l3" : v >= 10 ? "l2" : v > 0 ? "l1" : "") + '" title="' + esc(d.toDateString()) + '"></i>'; d.setDate(d.getDate() + 1); }
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Last fifteen weeks</h2><span class="small">Longest streak ' + longest() + '</span></div><div class="panel"><div class="heat" role="img" aria-label="Days you practised in the last fifteen weeks">' + cells + "</div></div></div>";
    var js = S.journal.slice().reverse();
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Journal</h2>' + (js.length > 3 ? '<button class="link" data-a="journal">See all ' + js.length + "</button>" : "") + "</div>" + (js.length ? '<div class="group">' + js.slice(0, 3).map(jentry).join("") + "</div>" : '<div class="panel small">After each practice you can note what you noticed. Your reflections will gather here.</div>') + "</div>";
    h += '<div class="sec"><div class="sechd"><h2 class="h2">Settings</h2></div>';
    h += '<div class="group"><div class="srow" style="flex-wrap:wrap"><span class="tx"><div class="tt">Appearance</div></span><div class="seg" style="width:100%">' + [["auto", "Automatic"], ["light", "Light"], ["dark", "Dark"]].map(function (x) { return '<button data-a="theme" data-v="' + x[0] + '" aria-pressed="' + (S.set.theme === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div></div>";
    h += '<div class="srow" style="flex-wrap:wrap"><span class="tx"><div class="tt">Voice guidance</div><div class="mm">How often the voice speaks during a practice</div></span><div class="seg" style="width:100%">' + ["more", "balanced", "spacious"].map(function (g) { return '<button data-a="sguide" data-v="' + g + '" aria-pressed="' + (S.set.guide === g) + '">' + GUIDE_LABEL[g] + "</button>"; }).join("") + "</div></div>";
    h += '<div class="srow" style="flex-wrap:wrap"><span class="tx"><div class="tt">Captions</div><div class="mm">Show the words while the voice speaks</div></span><div class="seg" style="width:100%"><button data-a="caps" data-v="1" aria-pressed="' + !!S.set.captions + '">On</button><button data-a="caps" data-v="0" aria-pressed="' + !S.set.captions + '">Off</button></div></div></div>';
    h += '<div class="group"><button class="srow" data-a="voices"><span class="tx"><div class="tt">Meet the voices</div><div class="mm">Five narrators, one for each kind of practice</div></span>' + ic("right") + '</button><button class="srow" data-a="about"><span class="tx"><div class="tt">About Heartwood</div><div class="mm">Sources, voices and care</div></span>' + ic("right") + '</button><button class="srow" data-a="reset"><span class="tx"><div class="tt" style="color:var(--accent)">' + (ui.resetArm ? "Tap again to clear everything" : "Reset progress") + '</div><div class="mm">' + (ui.resetArm ? "This cannot be undone" : "Clears your history, bookmarks, course progress and journal") + '</div></span></button></div></div>';
    return h + "</div>";
  }
  function jentry(e) {
    var m = MED[e.m];
    return '<div class="jentry"><div class="q">' + esc(new Date(e.t).toLocaleDateString(undefined, { month: "short", day: "numeric" })) + " · " + esc(m ? m.title : e.m === "timer" ? "Timer" : "Practice") + (e.mood ? " · " + esc((MOODS.filter(function (x) { return x[0] === e.mood; })[0] || [0, ""])[1]) : "") + "</div>" + (e.q ? '<div class="small" style="margin-top:4px;font-style:italic">' + esc(e.q) + "</div>" : "") + (e.text ? '<div class="a">' + esc(e.text) + "</div>" : "") + "</div>";
  }
  function viewJournal() {
    var js = S.journal.slice().reverse();
    return '<div class="page">' + pageHead("Journal") + '<div class="wrap" style="padding-top:4px"><h1 class="h1">Journal</h1></div><div class="group" style="margin-top:18px">' + js.map(jentry).join("") + "</div></div>";
  }
  function viewVoices() {
    var h = '<div class="page">' + pageHead("Voices") + '<div class="wrap" style="padding-top:4px"><h1 class="h1">Meet the voices</h1><p class="sub" style="margin-top:8px">Listen to each guide, then search by name in Explore to find their practices. All five voices work offline.</p></div><div class="list" style="margin-top:20px">';
    Object.keys(VOICE).forEach(function (k) {
      var v = VOICE[k], cats = C.CATS.filter(function (c) { return c.voice === k; }).map(function (c) { return c.name; });
      var paths = C.PATHS.filter(function (p) { return p.voice === k; }).map(function (p) { return p.title; });
      h += '<button class="item" data-a="sample" data-v="' + k + '"><span class="art" style="width:56px;height:56px;border-radius:50%">' + art("mist", "voice-" + k) + '</span><span class="tx"><div class="tt">' + esc(v.name) + '</div><div class="mm">' + esc(v.desc) + '</div><div class="mm">' + esc(cats.concat(paths).join(" · ")) + '</div></span><span class="iconbtn" style="width:38px;height:38px">' + ic(sample.voice === k && sample.playing ? "pause" : "play") + "</span></button>";
    });
    return h + '</div><p class="small wrap" style="margin-top:18px">The voices are made with Kokoro, an open speech model, and are not recordings of real people.</p></div>';
  }
  function viewAbout() {
    var h = '<div class="page">' + pageHead("About") + '<div class="wrap prose" style="padding-top:4px"><div class="logo" style="color:var(--accent)">' + LOGO + '<span style="color:var(--ink)">Heartwood</span></div>';
    h += "<p style=\"margin-top:16px\">Heartwood is a meditation companion rooted in the Buddha's teaching. The practices come from the early discourses of the Pali Canon and from the living traditions that grew from them: Theravāda, Zen and Tibetan. Each practice names its source, so you can read further.</p>";
    h += "<p><b>The voices.</b> Narration is generated with Kokoro, an open-source speech model released under the Apache 2.0 licence, and recorded into the app. The narrators are synthetic voices, not recordings of real people. Everything plays offline.</p>";
    h += "<p><b>The sounds.</b> The bells, rain, ocean, stream and night sounds are synthesised for Heartwood.</p>";
    h += "<p><b>Your data.</b> Your saved practices, history, course progress and journal stay on this device. Nothing is sent anywhere.</p>";
    h += "<p><b>Care.</b> Meditation can bring up strong feelings. Heartwood is not a substitute for medical or mental health care. If you are in crisis, call or text 988 in the US, or your local emergency number.</p>";
    h += '<p class="small">Typefaces: Newsreader and Instrument Sans, SIL Open Font Licence.</p></div></div>';
    return h;
  }
  function pageHead(t, med) {
    var saved = med && S.saved.indexOf(med.id) >= 0;
    var button = med ? '<button class="iconbtn bookmark" data-a="bookmark" data-id="' + med.id + '" aria-label="Save practice" aria-pressed="' + saved + '">' + ic("bookmark") + '</button>' : '<span style="width:44px"></span>';
    return '<div class="pagehd"><button class="iconbtn" data-a="back" aria-label="Back">' + ic("left") + '</button><div class="t">' + esc(t) + "</div>" + button + "</div>"; }

  /* ---------------- onboarding ---------------- */
  function viewOnb() {
    var st = ui.onb, h = '<div class="onb' + (!st ? ' landing' : '') + '"><div class="in">';
    if (st === 0) {
      h += '<div class="welcome">' + artBox("mist", "welcome") + '<div class="ov"></div><div class="logo">' + LOGO + 'Heartwood</div><div class="welcome-copy"><h1 class="h1">A place to<br><em>be still.</em></h1><p>Guided meditations and courses rooted in Buddhist tradition. Listen anywhere, even offline.</p><button class="btn" data-a="onb" data-v="1">Get started ' + ic("right") + '</button><button class="skipintro" data-a="onbskip">Skip to practices</button></div></div>';
    } else if (st === 1) {
      h += '<div class="stepper"><i class="on"></i><i></i></div><h1 class="h1">What brings you here?</h1><p class="sub" style="margin-top:8px">Choose as many as you like. It shapes what you see first.</p><div class="pick">' + GOALS.map(function (g) { var on = S.goals.indexOf(g[0]) >= 0; return '<button data-a="goal" data-v="' + g[0] + '" aria-pressed="' + on + '"><span class="em">' + artBox(g[2], "goal-" + g[0]) + "</span>" + esc(g[1]) + '<span class="ck">' + ic("check") + "</span></button>"; }).join("") + '</div><div style="margin-top:auto;padding-top:22px"><button class="btn" data-a="onb" data-v="2">Continue</button></div>';
    } else {
      h += '<div class="stepper"><i class="on"></i><i class="on"></i></div><h1 class="h1">How much have you meditated?</h1><div class="pick">' + [["new", "I am new to it"], ["some", "I have tried it a few times"], ["regular", "I practise regularly"]].map(function (x) { return '<button data-a="exp" data-v="' + x[0] + '" aria-pressed="' + (S.exp === x[0]) + '">' + esc(x[1]) + '<span class="ck">' + ic("check") + "</span></button>"; }).join("") + '</div><div style="margin-top:auto;padding-top:22px"><button class="btn" data-a="onbdone"' + (S.exp ? "" : " disabled") + ">Start practising</button></div>";
    }
    return h + "</div></div>";
  }

  /* ---------------- render ---------------- */
  var root = $("#app");
  function render() {
    applyTheme();
    var top = nav.stack[nav.stack.length - 1], h;
    if (top) {
      if (top.type === "med") h = viewMed(MED[top.id]);
      else if (top.type === "course") h = viewCourse(PATH[top.id]);
      else if (top.type === "day") h = viewDay(PATH[top.id], PATH[top.id].days[top.n - 1]);
      else if (top.type === "saved" || top.type === "needs") h = collection(top.type === "saved");
      else if (top.type === "journal") h = viewJournal();
      else if (top.type === "voices") h = viewVoices();
      else if (top.type === "about") h = viewAbout();
    } else {
      h = { today: viewToday, explore: viewExplore, courses: viewCourses, timer: viewTimer, you: viewYou }[nav.tab]();
    }
    var tabs = [["today", "Today", "sun"], ["explore", "Explore", "compass"], ["courses", "Courses", "path"], ["timer", "Timer", "timer"], ["you", "You", "user"]];
    h += '<nav class="tabbar" aria-label="Sections">' + tabs.map(function (t) { return '<button class="tab" data-a="tab" data-t="' + t[0] + '"' + (nav.tab === t[0] ? ' aria-current="page"' : "") + ">" + ic(t[2]) + t[1] + "</button>"; }).join("") + "</nav>";
    if (!S.onboarded) h = viewOnb();
    root.innerHTML = h;
    var q = $("#q"); if (q) q.addEventListener("input", function () { ui.q = q.value; $("#exbody").innerHTML = exploreBody(); });
    var selected = $('.chips [data-a="cat"][aria-pressed="true"]');
    if (selected) selected.parentElement.scrollLeft = Math.max(0, selected.offsetLeft - 30);
    onScroll();
  }
  function onScroll() { var hd = $(".pagehd"); if (hd) hd.classList.toggle("solid", window.scrollY > 180); }
  window.addEventListener("scroll", onScroll, { passive: true });
  function rerender() { var y = window.scrollY; render(); window.scrollTo(0, y); }
  function toast(t) {
    var el = $(".toast"); if (el) el.remove();
    el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = t; document.body.appendChild(el);
    clearTimeout(ui.toastT); ui.toastT = setTimeout(function () { el.remove(); }, 2600);
  }

  /* ---------------- audio ---------------- */
  var FRB = A.frameBytes || 192;   // bytes in one 24 ms MP3 frame
  var silFrame = (function () { try { var b = atob(A.silence || ""); var u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.length === FRB ? u : null; } catch (e) { return null; } })();
  var silBlock = null;
  function silence(frames) {
    var parts = [];
    if (!silFrame || frames <= 0) return parts;
    if (!silBlock) { silBlock = new Uint8Array(FRB * 250); for (var i = 0; i < 250; i++) silBlock.set(silFrame, i * FRB); }
    while (frames >= 250) { parts.push(silBlock); frames -= 250; }
    if (frames > 0) parts.push(silBlock.subarray(0, frames * FRB));
    return parts;
  }
  var groupCache = {}, groupOrder = [];
  function loadFile(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url + " " + r.status); return r.arrayBuffer(); }).then(function (b) { return new Uint8Array(b); });
  }
  function loadGroup(g) {
    if (groupCache[g]) return groupCache[g];
    var p = loadFile("audio/" + g + ".mp3");
    groupCache[g] = p; groupOrder.push(g);
    p.catch(function () { delete groupCache[g]; });
    if (groupOrder.length > 14) { var old = groupOrder.shift(); delete groupCache[old]; }
    return p;
  }
  var bellCache = {};
  function loadBell(k) { if (!bellCache[k]) { bellCache[k] = loadFile("sounds/bell-" + k + ".mp3"); bellCache[k].catch(function () { delete bellCache[k]; }); } return bellCache[k]; }

  /* Build one continuous MP3 from a plan: bells, narration and silent frames. */
  function assemble(plan) {
    var groups = {}, bells = {};
    plan.events.forEach(function (e) { if (e.bell) bells[e.bell] = 1; else groups[e.g] = 1; });
    var gl = Object.keys(groups), bl = Object.keys(bells);
    return Promise.all(gl.map(loadGroup).concat(bl.map(loadBell))).then(function (bufs) {
      var G = {}, B = {};
      gl.forEach(function (g, i) { G[g] = bufs[i]; });
      bl.forEach(function (b, i) { B[b] = bufs[gl.length + i]; });
      var parts = [], cur = 0, caps = [];
      plan.events.forEach(function (e) {
        var start = Math.max(cur, Math.round(e.t / E.FR)), frames;
        parts = parts.concat(silence(start - cur));
        if (e.bell) {
          parts.push(B[e.bell]);
          frames = B[e.bell].length / FRB;
        } else {
          var c = A.clips[e.g] && A.clips[e.g][e.i];
          if (!c || G[e.g].length < c[0] + c[1]) throw Error("Incomplete recording. Please try again.");
          var data = G[e.g].subarray(c[0], c[0] + c[1]);
          var breaks = (A.phrasing && A.phrasing[e.g] && A.phrasing[e.g][e.i]) || [];
          var lines = e.text.replace(/\s+~\s+/g, "\n").replace(/([.?!]) +/g, "$1\n").split("\n");
          var offset = 0, removed = 0, from = start;
          // Preserve whole paragraphs in the talk reader, shorter lines in practice.
          var split = !plan.talk && lines.length === breaks.length + 1;
          breaks.forEach(function (pair, i) {
            var at = pair[0], cut = pair[1], to = start + at - removed;
            if (split) caps.push({ a: from * E.FR, b: to * E.FR, text: lines[i], cue: e.cue });
            parts.push(data.subarray(offset * FRB, at * FRB));
            offset = at + cut; removed += cut; from = to;
          });
          parts.push(data.subarray(offset * FRB));
          frames = c[2] - removed;
          caps.push({ a: (split ? from : start) * E.FR, b: (start + frames) * E.FR,
            text: split ? lines[lines.length - 1] : e.text, cue: e.cue });
        }
        cur = start + frames;
      });
      var endF = Math.round(plan.length / E.FR);
      if (endF > cur) { parts = parts.concat(silence(endF - cur)); cur = endF; }
      return { blob: new Blob(parts, { type: "audio/mpeg" }), length: cur * E.FR, caps: caps };
    });
  }

  var voiceEl = new Audio(), ambEl = new Audio(), prevEl = new Audio();
  voiceEl.preload = "auto"; ambEl.loop = true; ambEl.preload = "auto";
  [voiceEl, ambEl, prevEl].forEach(function (a) { a.setAttribute("playsinline", ""); a.setAttribute("x-webkit-airplay", "deny"); });
  var silentURL = null;
  function primeAudio() {
    // Called inside a tap, so the browser lets these elements play later.
    try {
      if (!silentURL && silFrame) silentURL = URL.createObjectURL(new Blob(silence(42), { type: "audio/mpeg" }));
      if (silentURL) { voiceEl.src = silentURL; var p = voiceEl.play(); if (p && p.catch) p.catch(noop); }
    } catch (e) {}
  }
  function startAmbient(k) {
    if (!k || k === "none") { ambEl.pause(); ambEl.removeAttribute("src"); return; }
    var url = "sounds/" + k + ".wav";
    if (ambEl.getAttribute("src") !== url) ambEl.src = url;
    try { ambEl.volume = 1; } catch (e) {}
    var p = ambEl.play(); if (p && p.catch) p.catch(noop);
  }

  /* ---------------- sessions ---------------- */
  var ses = null;
  function begin(o) {
    // o: {kind, plan, title, sub, art, seed, med, key, amb, voice}
    stopSample();
    primeAudio();
    startAmbient(o.amb);
    ses = o; ses.state = "loading"; ses.url = null; ses.capOn = S.set.captions; ses.para = -1; ses.max = 0; ses.drag = false; ses.ended = false;
    drawPlayer();
    assemble(o.plan).then(function (r) {
      if (ses !== o) return;
      ses.caps = r.caps; ses.length = r.length;
      if (ses.url) URL.revokeObjectURL(ses.url);
      ses.url = URL.createObjectURL(r.blob);
      voiceEl.src = ses.url;
      ses.state = "ready";
      drawPlayer();
      setMedia();
      var p = voiceEl.play();
      if (p && p.then) p.then(function () { if (ses === o) { ses.state = "playing"; drawPlayer(); } }).catch(function () { if (ses === o) { ses.state = "paused"; ambEl.pause(); drawPlayer(); } });
      else { ses.state = "playing"; drawPlayer(); }
    }).catch(function (err) {
      if (ses !== o) return;
      ambEl.pause(); ses.state = "error"; ses.err = String(err && err.message || err); drawPlayer();
    });
  }
  function setMedia() {
    if (!("mediaSession" in navigator) || !ses) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: ses.title, artist: "Heartwood" + (ses.voice ? " · " + VOICE[ses.voice].name : ""), album: ses.sub || "Heartwood", artwork: [{ src: artwork(ses.art, ses.seed), type: "image/webp" }] });
      navigator.mediaSession.setActionHandler("play", function () { resume(); });
      navigator.mediaSession.setActionHandler("pause", function () { pause(); });
      navigator.mediaSession.setActionHandler("seekbackward", function () { seek(-15); });
      navigator.mediaSession.setActionHandler("seekforward", function () { seek(15); });
      try { navigator.mediaSession.setActionHandler("stop", function () { endSession(false); }); } catch (e) {}
    } catch (e) {}
  }
  voiceEl.addEventListener("error", function () {
    if (ses && ses.url && voiceEl.src === ses.url) {
      ambEl.pause(); ses.state = "error"; ses.err = "Please try again."; drawPlayer();
    }
  });
  function pause() { if (!ses || ses.state === "loading") return; voiceEl.pause(); ambEl.pause(); }
  function resume() {
    if (!ses || !ses.url) return;
    if (ses.amb && ses.amb !== "none") { var a = ambEl.play(); if (a && a.catch) a.catch(noop); }
    var p = voiceEl.play(); if (p && p.catch) p.catch(noop);
  }
  function seek(d) { if (!ses || !ses.url) return; voiceEl.currentTime = Math.max(0, Math.min((ses.length || 0) - 0.5, voiceEl.currentTime + d)); tick(); }
  voiceEl.addEventListener("play", function () {
    if (ses && ses.url && voiceEl.src === ses.url) {
      ses.state = "playing"; syncCtl();
      if (ses.amb && ses.amb !== "none" && ambEl.paused) { var p = ambEl.play(); if (p && p.catch) p.catch(noop); }
    }
  });
  voiceEl.addEventListener("pause", function () { if (ses && ses.url && ses.state === "playing") { ses.state = "paused"; ambEl.pause(); syncCtl(); } });
  voiceEl.addEventListener("timeupdate", function () { tick(); });
  voiceEl.addEventListener("ended", function () { if (ses && ses.url && voiceEl.src === ses.url) endSession(true); });

  function elapsed() { return ses && ses.url ? Math.max(ses.max || 0, voiceEl.currentTime || 0) : 0; }
  function tick() {
    if (!ses || !ses.url || !voiceEl.src || voiceEl.src !== ses.url) return;
    var t = voiceEl.currentTime || 0, L = ses.length || 1;
    ses.max = Math.max(ses.max || 0, t);
    var r = $("#pr"); if (r && !ses.drag) { r.value = String(Math.round(t / L * 1000)); r.style.setProperty("--p", (t / L * 100).toFixed(2) + "%"); }
    var a = $("#pt1"), b = $("#pt2"); if (!ses.drag) { if (a) a.textContent = clock(t); if (b) b.textContent = "-" + clock(L - t); }
    if (ses.kind === "talk") {
      var idx = -1; ses.caps.forEach(function (c, i) { if (t >= c.a - 0.3) idx = i; });
      if (idx !== ses.para) {
        ses.para = idx;
        var ps = document.querySelectorAll(".reader p");
        for (var i = 0; i < ps.length; i++) ps[i].classList.toggle("on", i === idx);
        if (ps[idx]) ps[idx].scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      }
      return;
    }
    var cap = $("#cap"); if (!cap) return;
    var cur = null; ses.caps.forEach(function (c) { if (t >= c.a - 0.2 && t <= c.b + 3) cur = c; });
    var txt = cur && ses.capOn ? plain(cur.text) : "";
    if (cap.getAttribute("data-t") !== txt) {
      cap.setAttribute("data-t", txt);
      cap.textContent = txt; cap.scrollTop = 0; cap.classList.toggle("off", !txt);
    }
  }
  function syncCtl() {
    var m = $("#pmain"); if (m) { m.innerHTML = ic(ses && ses.state === "playing" ? "pause" : "play"); m.setAttribute("aria-label", ses && ses.state === "playing" ? "Pause" : "Play"); }
    var o = $(".orb"); if (o) o.classList.toggle("on", !!ses && ses.state === "playing");
  }

  var pel = null;
  function drawPlayer() {
    root.inert = !!ses;
    if (!ses) { if (pel) { pel.remove(); pel = null; } document.body.style.overflow = ""; return; }
    if (!pel) { pel = document.createElement("div"); pel.className = "player"; pel.setAttribute("role", "dialog"); pel.setAttribute("aria-modal", "true"); pel.setAttribute("aria-label", ses.title); document.body.appendChild(pel); document.body.style.overflow = "hidden"; }
    var mid;
    if (ses.state === "loading") mid = '<div class="orbwrap"><div class="loading"><div class="spin"></div>Preparing your session</div></div>';
    else if (ses.state === "error") mid = '<div class="orbwrap"><div class="loading" style="text-align:center;padding:0 20px">The audio could not be loaded.<br><span style="font-size:13px;opacity:.75">' + esc(ses.err || "") + '</span><button class="btn small" style="margin-top:10px;background:#fff;color:#14201b" data-a="retry">Try again</button></div></div>';
    else if (ses.kind === "talk") mid = '<div class="reader">' + ses.caps.map(function (c) { return "<p>" + esc(c.text) + "</p>"; }).join("") + "</div>";
    else mid = '<div class="orbwrap"><div class="orb"></div></div><div id="cap" class="cap off" aria-live="polite" data-t=""></div>';
    var ready = ses.state !== "loading" && ses.state !== "error";
    pel.innerHTML = '<div class="bg">' + artBox(ses.art, ses.seed) + '</div><div class="in"><div class="ph"><button class="pbtn" data-a="pclose" aria-label="End session">' + ic("x") + '</button><div class="ptitle"><b>' + esc(ses.title) + "</b><span>" + esc((ses.sub || "") + (ses.voice ? " · " + VOICE[ses.voice].name : "")) + '</span></div><span style="width:44px"></span></div>' + mid +
      (ready ? '<div class="pbar"><input id="pr" type="range" min="0" max="1000" value="0" aria-label="Position"><div class="ptimes"><span id="pt1">0:00</span><span id="pt2">-' + clock(ses.length || 0) + '</span></div></div><div class="pctl"><button class="skip" data-a="pseek" data-v="-15" aria-label="Back 15 seconds">' + ic("back15") + '</button><button id="pmain" class="main" data-a="ptoggle" aria-label="Play">' + ic("play") + '</button><button class="skip" data-a="pseek" data-v="15" aria-label="Forward 15 seconds">' + ic("fwd15") + "</button></div>" +
        (ses.kind === "talk" || ses.kind === "timer" ? "" : '<div class="pfoot"><button data-a="pcaps" aria-pressed="' + !!ses.capOn + '">' + (ses.capOn ? "Captions on" : "Captions off") + "</button></div>") : "") + "</div>";
    var r = $("#pr");
    if (r) {
      r.addEventListener("input", function () { ses.drag = true; var t = r.value / 1000 * ses.length; r.style.setProperty("--p", r.value / 10 + "%"); $("#pt1").textContent = clock(t); $("#pt2").textContent = "-" + clock(ses.length - t); });
      r.addEventListener("change", function () { ses.drag = false; voiceEl.currentTime = r.value / 1000 * ses.length; tick(); });
    }
    syncCtl(); tick();
  }

  function endSession(complete) {
    if (!ses) return;
    var s = ses, el = s.state === "error" || s.state === "loading" ? 0 : complete ? s.length : elapsed();
    ses = null;
    voiceEl.pause(); ambEl.pause();
    try { voiceEl.removeAttribute("src"); voiceEl.load(); } catch (e) {}
    if (s.url) setTimeout(function () { URL.revokeObjectURL(s.url); }, 1000);
    if ("mediaSession" in navigator) try { navigator.mediaSession.metadata = null; } catch (e) {}
    drawPlayer();
    var mins = Math.round(el / 6) / 10;
    var counts = s.kind === "talk" ? el > 0 && el >= s.length * 0.8 : el >= 60;
    if (s.kind === "talk") {
      if (counts && s.key) { S.done[s.key] = 1; S.active = s.pathId; save(); toast("Talk complete"); }
      rerender(); return;
    }
    if (!counts) { rerender(); return; }
    S.log.push({ t: Date.now(), m: s.med ? s.med.id : "timer", min: Math.round(Math.min(mins, s.plan.minutes || mins) * 10) / 10 });
    if (s.key && (complete || el >= s.length * 0.8)) { S.done[s.key] = 1; S.active = s.pathId; }
    save();
    if (s.med && s.med.cat === "sleep") { rerender(); return; }
    ui.finish = { med: s.med, mins: Math.max(1, Math.round(mins)), mood: "", text: "", key: s.key };
    drawFinish(); rerender();
  }

  var fel = null;
  function drawFinish() {
    var f = ui.finish; root.inert = !!f;
    if (!f) { if (fel) { fel.remove(); fel = null; } return; }
    if (!fel) { fel = document.createElement("div"); fel.className = "finish"; fel.setAttribute("role","dialog"); fel.setAttribute("aria-label","Reflection"); document.body.appendChild(fel); }
    var st = streak(), circ = 2 * Math.PI * 54;
    var q = f.med ? f.med.ask : "What did you notice while you sat?";
    fel.innerHTML = '<div class="in"><div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--soft)" stroke-width="6"/><circle cx="60" cy="60" r="54" fill="none" stroke="var(--sage)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><b>' + f.mins + '</b></div><div style="text-align:center"><div class="eyebrow">' + (f.mins === 1 ? "minute" : "minutes") + ' of practice</div><h1 class="h1" style="margin-top:8px">' + (st > 1 ? st + " days in a row" : "Well done") + '</h1><p class="sub" style="margin-top:8px">' + esc(f.med ? f.med.title : "Silent sitting") + "</p></div>" +
      '<div class="opt" style="margin-top:28px"><div class="lbl"><span>How do you feel?</span></div><div class="moods">' + MOODS.map(function (m) { return '<button class="mood" data-a="mood" data-v="' + m[0] + '" aria-pressed="' + (f.mood === m[0]) + '">' + moodIc(m[0]) + m[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="opt"><div class="lbl"><span>Reflect</span></div><p class="prose" style="font-family:var(--display);font-size:19px;margin-bottom:12px">' + esc(q) + '</p><textarea class="journal" id="jt" aria-label="Journal reflection" placeholder="Write a few words for your journal (optional)">' + esc(f.text) + "</textarea></div>" +
      '<div style="margin-top:22px"><button class="btn" data-a="fsave">Done</button></div></div>';
    var jt = $("#jt"); if (jt) jt.addEventListener("input", function () { f.text = jt.value; });
  }

  /* ---------------- voice samples ---------------- */
  var sample = { voice: "", playing: false, url: null };
  function playSample(v) {
    if (sample.voice === v && sample.playing) { stopSample(); rerender(); return; }
    stopSample();
    var request = sample = { voice: v, playing: true, url: null };
    function failed() {
      if (request !== sample || !request.playing) return;
      stopSample(); rerender(); toast("That sample could not be played.");
    }
    rerender();
    if (silFrame) {
      if (!silentURL) silentURL = URL.createObjectURL(new Blob(silence(42), { type: "audio/mpeg" }));
      prevEl.src = silentURL; prevEl.play().catch(noop);
    }
    assemble(E.planSample(v)).then(function (r) {
      if (sample !== request || !request.playing) return;
      request.url = URL.createObjectURL(r.blob); prevEl.src = request.url;
      return prevEl.play();
    }).catch(failed);
  }
  function stopSample() {
    sample.playing = false; prevEl.pause();
    if (sample.url) URL.revokeObjectURL(sample.url);
    sample.url = null;
  }
  prevEl.addEventListener("ended", function () {
    if (sample.url && prevEl.src === sample.url) { stopSample(); rerender(); }
  });

  /* ---------------- starting things ---------------- */
  function startMed(m, min, guide, amb, extra) {
    extra = extra || {};
    var plan = E.planMed(m, min, guide);
    begin({ kind: "med", plan: plan, med: m, title: m.title, sub: extra.sub || (CAT[m.cat].name + " · " + min + " min"), art: medArt(m), seed: m.id, amb: amb, voice: m.voice, key: extra.key, pathId: extra.pathId });
  }
  function startTalk(p, d) {
    var plan = E.planTalk(p.id, d.n, d.talk);
    begin({ kind: "talk", plan: plan, title: d.title, sub: p.title + " · Day " + d.n + " talk", art: pathArt(p), seed: "course-" + p.id, amb: "none", voice: p.voice, key: pkey(p, d.n, "t"), pathId: p.id });
  }
  function startSit(p, d, i) {
    var m = MED[d.sits[i]], min = E.fit(m, pathMin(p));
    startMed(m, min, S.set.guide, S.set.ambient, { key: pkey(p, d.n, "s" + i), pathId: p.id, sub: p.title + " · Day " + d.n + " · " + min + " min" });
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-a]"); if (!b || b.disabled) return;
    var a = b.getAttribute("data-a"), id = b.getAttribute("data-id"), v = b.getAttribute("data-v");
    if (a !== "sample" && sample.playing) { stopSample(); if (a === "bookmark") rerender(); }
    switch (a) {
      case "tab": tab(b.getAttribute("data-t")); break;
      case "needs": case "saved": go({ type: a }); break;
      case "bookmark":
        var found = S.saved.indexOf(id);
        if (found < 0) S.saved.unshift(id); else S.saved.splice(found, 1);
        save(); $(".bookmark").setAttribute("aria-pressed", String(found < 0));
        toast(found < 0 ? "Practice saved" : "Removed from saved"); break;
      case "back": back(); break;
      case "med": go({ type: "med", id: id }); break;
      case "course": go({ type: "course", id: id }); break;
      case "day": go({ type: "day", id: id, n: +b.getAttribute("data-n") }); break;
      case "cat":
      case "catpage": ui.cat = id; ui.q = ""; nav.tab = "explore"; nav.stack = []; render(); window.scrollTo(0, 0); break;
      case "pick": var pk = ui.pick || todayPick(); if (pk.kind === "talk") startTalk(pk.p, pk.d); else if (pk.kind === "sit") startSit(pk.p, pk.d, pk.i); else { var po = detailOpts(pk.m); startMed(pk.m, pk.min, po.guide, po.amb); } break;
      case "dmin": detailOpts(MED[id]).min = +v; rerender(); break;
      case "dguide": detailOpts(MED[id]).guide = v; rerender(); break;
      case "damb": detailOpts(MED[id]).amb = v; if (MED[id].cat !== "sleep") { S.set.ambient = v; Object.keys(ui.detail).forEach(function (k) { if (MED[k].cat !== "sleep") ui.detail[k].amb = v; }); save(); } rerender(); break;
      case "begin": var m = MED[id], o = detailOpts(m); S.set.last[id] = o.min; save(); startMed(m, o.min, o.guide, o.amb); break;
      case "talk": startTalk(PATH[id], PATH[id].days[+b.getAttribute("data-n") - 1]); break;
      case "sit": startSit(PATH[id], PATH[id].days[+b.getAttribute("data-n") - 1], +b.getAttribute("data-i")); break;
      case "level": S.set.level = v; save(); rerender(); break;
      case "tstep": var tm = S.set.tmin; tm = +v > 0 ? (tm < 10 ? tm + 1 : Math.floor(tm / 5) * 5 + 5) : (tm <= 10 ? tm - 1 : Math.ceil(tm / 5) * 5 - 5); S.set.tmin = Math.max(1, Math.min(120, tm)); save(); rerender(); break;
      case "tmin": S.set.tmin = +v; save(); rerender(); break;
      case "tevery": S.set.tevery = +v; save(); rerender(); break;
      case "tamb": S.set.tamb = v; save(); rerender(); break;
      case "tstart":
        var interval = S.set.tevery < S.set.tmin ? S.set.tevery : 0;
        begin({ kind: "timer", plan: E.planTimer(S.set.tmin, interval), title: "Silent sitting",
          sub: S.set.tmin + " min" + (interval ? " · bell every " + interval + " min" : ""),
          art: "mist", seed: "timer", amb: S.set.tamb }); break;
      case "ptoggle": if (ses && ses.state === "playing") pause(); else resume(); break;
      case "pseek": seek(+v); break;
      case "pcaps": if (ses) { ses.capOn = !ses.capOn; S.set.captions = ses.capOn; save(); b.setAttribute("aria-pressed", String(ses.capOn)); b.textContent = ses.capOn ? "Captions on" : "Captions off"; tick(); } break;
      case "pclose": endSession(false); break;
      case "retry": if (ses) { var o2 = ses; endSession(false); begin(o2); } break;
      case "mood": if (ui.finish) { ui.finish.mood = ui.finish.mood === v ? "" : v; var t = $("#jt"); if (t) ui.finish.text = t.value; drawFinish(); } break;
      case "fsave":
        var f = ui.finish;
        if (f && (f.text.trim() || f.mood)) { S.journal.push({ t: Date.now(), m: f.med ? f.med.id : "timer", q: f.med ? f.med.ask : "", text: f.text.trim(), mood: f.mood }); save(); }
        ui.finish = null; drawFinish(); rerender(); break;
      case "theme": S.set.theme = v; save(); rerender(); break;
      case "sguide": S.set.guide = v; ui.detail = {}; save(); rerender(); break;
      case "caps": S.set.captions = v === "1"; save(); rerender(); break;
      case "voices": go({ type: "voices" }); break;
      case "about": go({ type: "about" }); break;
      case "journal": go({ type: "journal" }); break;
      case "sample": playSample(v); break;
      case "reset":
        if (!ui.resetArm) { ui.resetArm = true; rerender(); setTimeout(function () { if (ui.resetArm) { ui.resetArm = false; if (!nav.stack.length && nav.tab === "you") rerender(); } }, 6000); break; }
        ui.resetArm = false; var keep = S.set; S = fresh(); S.set = keep; S.set.last = {}; ui.detail = {}; S.onboarded = true; save(); rerender(); toast("Progress cleared");
        break;
      case "onb": ui.onb = +v; render(); break;
      case "onbskip": S.onboarded = true; S.exp = "regular"; save(); render(); break;
      case "goal": var gi = S.goals.indexOf(v); if (gi >= 0) S.goals.splice(gi, 1); else S.goals.push(v); b.setAttribute("aria-pressed", String(gi < 0)); break;
      case "exp": S.exp = v; render(); break;
      case "onbdone": S.onboarded = true; save(); nav.tab = "today"; render(); window.scrollTo(0, 0); break;
    }
  });
  document.addEventListener("keydown", function (e) {
    if (!ses || e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); if (ses.state === "playing") pause(); else resume(); }
    else if (e.key === "ArrowLeft") seek(-15);
    else if (e.key === "ArrowRight") seek(15);
    else if (e.key === "Escape") endSession(false);
  });

  window.HW_APP = { state: function () { return S; }, nav: nav, ui: ui, session: function () { return ses; }, assemble: assemble, engine: E, render: render, end: endSession };
  render();
})();
