/* Heartwood session planner.
   Turns a practice, a length and a guidance setting into a timeline of bells, narration and
   short guidance cues. Pure functions: no DOM, no audio, so it can be tested on its own. */
(function (root) {
  "use strict";
  var FR = 0.024;                     // one MP3 frame: 576 samples at 24 kHz
  var GUIDE = { more: 0.7, balanced: 1, spacious: 1.8 };
  var STEP_GAP = 2.4;                 // silence between consecutive opening or closing passages

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function Engine(C, A) {
    var clips = (A && A.clips) || {};
    var bells = (A && A.bells) || { start: 375, end: 542, soft: 250 };
    var E = {};
    E.FR = FR;
    E.GUIDE = GUIDE;
    E.bellDur = function (k) { return bells[k] * FR; };
    E.hasAudio = function (g) { return !!clips[g]; };
    /* Duration of one recorded clip; an estimate from the text if the clip is missing. */
    E.dur = function (g, i, text) {
      var c = clips[g] && clips[g][i];
      if (c) {
        var cuts = A.phrasing && A.phrasing[g] && A.phrasing[g][i];
        var removed = cuts ? cuts.reduce(function (sum, pair) { return sum + pair[1]; }, 0) : 0;
        return (c[2] - removed) * FR;
      }
      text = text || "";
      var parts = text.split(" ~ ").length - 1;
      var sents = (text.match(/[.!?]+/g) || []).length;
      return text.length / 13.5 + parts * 2.6 + sents * 0.7 + 0.4;
    };
    E.pace = function (med, min, guide) {
      var p = (med.pace || 45) * (GUIDE[guide] || 1) * (1 + Math.max(0, (min - 20) / 40));
      // Never leave long stretches without a word: cap the gap for each guidance level.
      var cap = { more: 75, balanced: 120, spacious: 210 }[guide] || 120;
      return Math.max(20, Math.min(cap, p));
    };

    function items(med) {
      var g = "m-" + med.id;
      return med.s.map(function (e, i) { return { p: e[0], text: e[1], i: i, g: g, d: E.dur(g, i, e[1]) }; });
    }
    function total(list) { return list.reduce(function (s, x) { return s + x.d; }, 0) + Math.max(0, list.length - 1) * STEP_GAP; }

    /* Which passages fit in this length. Returns null when the length is too short for the core. */
    function choose(med, min) {
      var T = min * 60, sleep = med.cat === "sleep";
      var lvl = min >= 20 ? 3 : min >= 10 ? 2 : 1;
      var all = items(med);
      var open = all.filter(function (x) { return x.p === 0; });
      var close = all.filter(function (x) { return x.p === 9; });
      var mids = all.filter(function (x) { return x.p !== 0 && x.p !== 9 && x.p <= lvl; });
      var lead = E.bellDur("start") + 1;
      var tail = sleep ? 0 : 4;
      var usable = (sleep ? T * 0.72 : T) - lead - tail;
      var cap = usable * (min <= 5 ? 0.85 : min <= 10 ? 0.72 : 0.6);
      var speech = function () { return total(open) + total(mids) + total(close) + 6; };
      while (speech() > cap) {
        var worst = -1, wp = 1;
        for (var k = mids.length - 1; k >= 0; k--) if (mids[k].p > wp) { wp = mids[k].p; worst = k; }
        if (worst < 0) break;
        mids.splice(worst, 1);
      }
      if (speech() > usable * 0.95) return null;
      return { T: T, sleep: sleep, open: open, close: close, mids: mids, lead: lead, tail: tail };
    }

    E.feasible = function (med, min) { return !!choose(med, min); };
    E.durations = function (med) {
      var list = (med.durs || [5, 10, 15, 20, 30, 45, 60]).filter(function (m) { return E.feasible(med, m); });
      if (!list.length) {
        for (var m = (med.durs || [5])[0]; m <= 90; m += 5) if (E.feasible(med, m)) { list = [m]; break; }
      }
      return list.length ? list : [Math.max.apply(null, med.durs || [10])];
    };
    /* The nearest length that works, at or above the one asked for. */
    E.fit = function (med, min) {
      if (E.feasible(med, min)) return min;
      for (var m = min + 1; m <= min + 60; m++) if (E.feasible(med, m)) return m;
      return min;
    };

    function cueSource(fam, voice, seed) {
      var texts = (C.CUES && C.CUES[fam]) || [];
      var g = "c-" + fam + "-" + voice;
      var list = texts.map(function (t, i) { return { g: g, i: i, text: t, d: E.dur(g, i, t), cue: true }; });
      if (fam !== "sweep" && fam !== "count") {
        var r = rng(seed);
        for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = list[i]; list[i] = list[j]; list[j] = t; }
      }
      var at = 0;
      return {
        any: list.length > 0,
        peek: function () { return list[at % list.length]; },
        take: function () { var c = list[at % list.length]; at++; return c; }
      };
    }

    /* A guided practice. */
    E.planMed = function (med, min, guide) {
      var ch = choose(med, min) || choose(med, E.fit(med, min));
      if (!ch) throw new Error("no plan for " + med.id);
      var T = ch.T, events = [{ t: 0, bell: "start", d: E.bellDur("start") }];
      var t = ch.lead;
      var voice = [];
      ch.open.forEach(function (x, k) { voice.push(at(x, t)); t += x.d + STEP_GAP; });
      var openEnd = t - STEP_GAP;
      var closeLen = total(ch.close);
      var closeStart = (ch.sleep ? T * 0.72 : T - ch.tail) - closeLen;
      var midLen = ch.mids.reduce(function (s, x) { return s + x.d; }, 0);
      var gap = Math.max(4, (closeStart - openEnd - midLen) / (ch.mids.length + 1));
      t = openEnd + gap;
      ch.mids.forEach(function (x) { voice.push(at(x, t)); t += x.d + gap; });
      t = Math.max(closeStart, t - gap + 4);
      ch.close.forEach(function (x) { voice.push(at(x, t)); t += x.d + STEP_GAP; });
      var lastEnd = t - STEP_GAP;

      // Fill the silences with short cues so the voice never disappears for long.
      var P = E.pace(med, min, guide);
      var src = cueSource(med.fam, med.voice, hash(med.id + ":" + min));
      var cues = [];
      if (src.any) {
        var stopAt = ch.sleep ? closeStart : Infinity;
        for (var k = 0; k + 1 < voice.length; k++) {
          var a = voice[k].t + voice[k].d, b = Math.min(voice[k + 1].t, stopAt);
          fill(a, b);
        }
      }
      function fill(a, b) {
        var G = b - a;
        if (G <= P * 1.15) return;
        var picks = [], used = 0;
        for (;;) {
          var c = src.peek();
          var s = (G - used - c.d) / (picks.length + 2);
          if (s < Math.min(P * 0.55, 12)) break;
          picks.push(src.take()); used += c.d;
          if ((G - used) / (picks.length + 1) <= P) break;
        }
        if (!picks.length) return;
        var sp = (G - used) / (picks.length + 1), x = a + sp;
        picks.forEach(function (c) { cues.push(at(c, x)); x += c.d + sp; });
      }
      voice.concat(cues).sort(function (p, q) { return p.t - q.t; }).forEach(function (e) { events.push(e); });
      var end = ch.sleep ? Math.max(T, lastEnd + 20) : Math.max(T, lastEnd + 3);
      if (!ch.sleep) events.push({ t: end, bell: "end", d: E.bellDur("end") });
      var length = ch.sleep ? end : end + E.bellDur("end");
      return { events: events, length: length, minutes: min, pace: P, voiced: voice.length, cues: cues.length };
    };

    function at(x, t) { return { t: t, g: x.g, i: x.i, d: x.d, text: x.text, cue: !!x.cue }; }

    /* Silent timer with optional interval bells. */
    E.planTimer = function (min, every) {
      var T = min * 60, events = [{ t: 0, bell: "start", d: E.bellDur("start") }];
      if (every > 0) for (var s = every * 60; s < T - 30; s += every * 60) events.push({ t: s, bell: "soft", d: E.bellDur("soft") });
      events.push({ t: T, bell: "end", d: E.bellDur("end") });
      return { events: events, length: T + E.bellDur("end"), minutes: min };
    };

    /* A course talk: paragraphs one after another. */
    E.planTalk = function (pathId, n, paras) {
      var g = "t-" + pathId + "-" + n, t = 0.8, events = [];
      paras.forEach(function (p, i) { var d = E.dur(g, i, p); events.push({ t: t, g: g, i: i, d: d, text: p }); t += d + (/\?$/.test(p) ? 1.7 : p.length > 200 ? 1.15 : 0.82); });
      return { events: events, length: t, minutes: t / 60, talk: true };
    };

    /* One voice sample. */
    E.planSample = function (voice) {
      var g = "x-" + voice, d = E.dur(g, 0, C.SAMPLE);
      return { events: [{ t: 0.2, g: g, i: 0, d: d, text: C.SAMPLE }], length: d + 0.4 };
    };
    return E;
  }
  root.HW_ENGINE = Engine;
  if (typeof module === "object" && module.exports) module.exports = Engine;
})(typeof window !== "undefined" ? window : globalThis);
